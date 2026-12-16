import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import { COOKIE_NAME } from "@/lib/sessionEdge";

/** Only ever used on a developer machine when .env.local is missing. */
const DEV_FALLBACK_SECRET = "daily_vibe_dev_only_secret_never_deployed";

/**
 * Production must supply a real secret — a shared fallback would let anyone
 * forge a session cookie. Fail loudly at boot instead of running insecurely.
 */
function resolveJwtSecret() {
  const secret = process.env.JWT_SECRET;

  if (process.env.NODE_ENV === "production") {
    if (!secret || secret.length < 32) {
      throw new Error(
        "JWT_SECRET is missing or shorter than 32 characters. Set it in the environment before deploying."
      );
    }
    return secret;
  }

  if (!secret) {
    console.warn(
      "[auth] JWT_SECRET is not set — using an insecure development fallback."
    );
  }

  return secret || DEV_FALLBACK_SECRET;
}

const JWT_SECRET = resolveJwtSecret();

export interface SessionPayload {
  userId: string;
  email: string;
  name: string;
}

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function signToken(payload: SessionPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "30d" });
}

export function verifyToken(token: string): SessionPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as SessionPayload;
  } catch (err) {
    return null;
  }
}

export function getSessionFromCookies(): SessionPayload | null {
  const cookieStore = cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyToken(token);
}

export function getSessionFromRequest(req: NextRequest): SessionPayload | null {
  const token = req.cookies.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyToken(token);
}

export { COOKIE_NAME };
