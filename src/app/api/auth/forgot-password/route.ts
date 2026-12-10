import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { isMailConfigured, sendPasswordResetEmail } from "@/lib/mail";
import { rateLimit, clientKey, FORGOT_LIMIT } from "@/lib/rateLimit";

/** How long an emailed reset link stays valid. */
const RESET_TOKEN_TTL_MINUTES = 30;
const RESET_TOKEN_TTL_MS = RESET_TOKEN_TTL_MINUTES * 60 * 1000;

/** Don't send more than one mail per address per minute. */
const RESEND_COOLDOWN_MS = 60 * 1000;

// Module-level cache: fine for a single Node process (dev / self-hosted).
const lastRequestAt = new Map<string, number>();

const ForgotPasswordSchema = z.object({
  email: z.string().email("Enter a valid email address"),
});

const GENERIC_MESSAGE =
  "If an account exists for that email, a reset link is on its way.";

export async function POST(req: NextRequest) {
  try {
    const limit = rateLimit(
      `forgot:${clientKey(req)}`,
      FORGOT_LIMIT.limit,
      FORGOT_LIMIT.windowMs
    );
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many reset requests. Please try again shortly." },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
      );
    }

    const body = await req.json().catch(() => ({}));
    const parsed = ForgotPasswordSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Enter a valid email address" },
        { status: 400 }
      );
    }

    if (!isMailConfigured()) {
      return NextResponse.json(
        { error: "Email is not configured on the server. Add SMTP_USER and SMTP_PASS to .env.local." },
        { status: 503 }
      );
    }

    const email = parsed.data.email.trim().toLowerCase();

    await connectToDatabase();

    const user = await User.findOne({ email });

    // Always answer the same way — never reveal whether an account exists.
    if (!user) {
      return NextResponse.json({ message: GENERIC_MESSAGE });
    }

    // Silently skip rapid repeats; the response looks identical.
    const previous = lastRequestAt.get(email) ?? 0;
    if (Date.now() - previous < RESEND_COOLDOWN_MS) {
      return NextResponse.json({ message: GENERIC_MESSAGE });
    }

    // Store only a hash of the token, never the token itself.
    const rawToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");

    user.resetPasswordTokenHash = tokenHash;
    user.resetPasswordExpiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MS);
    await user.save();

    try {
      const { resetUrl, messageId } = await sendPasswordResetEmail({
        to: user.email,
        name: user.name,
        token: rawToken,
        expiresInMinutes: RESET_TOKEN_TTL_MINUTES,
      });

      lastRequestAt.set(email, Date.now());

      // Long-lived process: keep the cooldown map from growing forever.
      if (lastRequestAt.size > 5000) lastRequestAt.clear();

      console.log(
        `[password-reset] sent to ${user.email} (messageId: ${messageId ?? "n/a"})`
      );

      // Handy while developing locally; never exposed in production.
      if (process.env.NODE_ENV !== "production") {
        console.log(`[password-reset] dev link: ${resetUrl}`);
      }
    } catch (mailError: any) {
      // Roll the token back so a failed send doesn't leave a live credential.
      await User.updateOne(
        { _id: user._id },
        { $unset: { resetPasswordTokenHash: 1, resetPasswordExpiresAt: 1 } }
      );

      console.error("[password-reset] send failed:", mailError?.message);
      return NextResponse.json(
        { error: "We couldn't send the email right now. Please try again shortly." },
        { status: 502 }
      );
    }

    return NextResponse.json({ message: GENERIC_MESSAGE });
  } catch (err: any) {
    console.error("Forgot password error:", err);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
