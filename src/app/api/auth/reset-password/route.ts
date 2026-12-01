import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { hashPassword, signToken, COOKIE_NAME } from "@/lib/auth";
import { analyzePassword, PASSWORD_MIN_LENGTH } from "@/lib/password";

const ResetPasswordSchema = z.object({
  token: z.string().min(20, "This reset link is invalid"),
  password: z
    .string()
    .min(PASSWORD_MIN_LENGTH, `Password must be at least ${PASSWORD_MIN_LENGTH} characters`)
    .max(200, "Password is too long"),
  confirmPassword: z.string().optional(),
});

const INVALID_LINK = {
  error: "This reset link is invalid or has expired. Please request a new one.",
};

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const parsed = ResetPasswordSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Invalid request" },
        { status: 400 }
      );
    }

    const { token, password, confirmPassword } = parsed.data;

    if (typeof confirmPassword === "string" && confirmPassword !== password) {
      return NextResponse.json({ error: "Passwords do not match" }, { status: 400 });
    }

    await connectToDatabase();

    // Tokens are stored hashed; an attacker with DB access still can't use them.
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

    const user = await User.findOne({
      resetPasswordTokenHash: tokenHash,
      resetPasswordExpiresAt: { $gt: new Date() },
    });

    if (!user) {
      return NextResponse.json(INVALID_LINK, { status: 400 });
    }

    const passwordHash = await hashPassword(password);
    const { strength: passwordStrength } = analyzePassword(password);

    // Update the password and burn the single-use token in one write.
    await User.updateOne(
      { _id: user._id },
      {
        $set: { passwordHash, passwordStrength },
        $unset: { resetPasswordTokenHash: 1, resetPasswordExpiresAt: 1 },
      }
    );

    const sessionToken = signToken({
      userId: user._id.toString(),
      email: user.email,
      name: user.name,
    });

    const response = NextResponse.json({
      message: "Password updated. You're signed in.",
      user: { id: user._id, name: user.name, email: user.email },
      passwordStrength,
    });

    response.cookies.set({
      name: COOKIE_NAME,
      value: sessionToken,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 30 * 24 * 60 * 60,
      path: "/",
    });

    return response;
  } catch (err: any) {
    console.error("Reset password error:", err);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
