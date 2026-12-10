import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { comparePassword, hashPassword, getSessionFromRequest } from "@/lib/auth";
import { analyzePassword, PASSWORD_MIN_LENGTH } from "@/lib/password";

const ChangePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Enter your current password"),
  newPassword: z
    .string()
    .min(PASSWORD_MIN_LENGTH, `Password must be at least ${PASSWORD_MIN_LENGTH} characters`)
    .max(200, "Password is too long"),
});

export async function POST(req: NextRequest) {
  try {
    const session = getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    const parsed = ChangePasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Validation failed" },
        { status: 400 }
      );
    }

    const { currentPassword, newPassword } = parsed.data;

    await connectToDatabase();
    const user = await User.findById(session.userId).select("+passwordHash");
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const matches = await comparePassword(currentPassword, user.passwordHash);
    if (!matches) {
      return NextResponse.json({ error: "Current password is incorrect" }, { status: 401 });
    }

    if (currentPassword === newPassword) {
      return NextResponse.json(
        { error: "New password must be different from the current one" },
        { status: 400 }
      );
    }

    const { strength } = analyzePassword(newPassword);
    user.passwordHash = await hashPassword(newPassword);
    // "empty" can't happen here (password length is validated), but the model
    // only accepts weak/medium/strong.
    user.passwordStrength = strength === "empty" ? "weak" : strength;

    // Any outstanding reset link becomes invalid once the password changes.
    user.resetPasswordTokenHash = undefined;
    user.resetPasswordExpiresAt = undefined;

    await user.save();

    return NextResponse.json({ message: "Password updated", passwordStrength: strength });
  } catch (err: any) {
    console.error("[auth] change-password failed:", err);
    return NextResponse.json({ error: "Could not update your password." }, { status: 500 });
  }
}
