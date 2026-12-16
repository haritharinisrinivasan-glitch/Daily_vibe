/**
 * Edge-safe session helpers.
 *
 * `src/lib/auth.ts` uses `jsonwebtoken`, which needs Node's `crypto` module and
 * therefore cannot be imported from `middleware.ts` (Edge runtime). This file
 * verifies the exact same HS256 token using Web Crypto, so the middleware can
 * reject forged or expired cookies before a page ever renders.
 */

export const COOKIE_NAME = "dailyvibe_session";

/** Must stay in sync with the fallback in `src/lib/auth.ts`. */
const DEV_FALLBACK_SECRET = "daily_vibe_dev_only_secret_never_deployed";

export interface SessionPayload {
  userId: string;
  email: string;
  name: string;
  exp?: number;
}

function resolveSecret(secret: string | undefined): string | null {
  if (secret) return secret;
  // Production must never verify against a shared fallback secret.
  if (process.env.NODE_ENV === "production") return null;
  return DEV_FALLBACK_SECRET;
}

function base64UrlToBytes(input: string): Uint8Array {
  const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function decodeSegment<T>(segment: string): T | null {
  try {
    return JSON.parse(new TextDecoder().decode(base64UrlToBytes(segment))) as T;
  } catch {
    return null;
  }
}

/**
 * Returns the session payload only when the signature is valid and the token
 * has not expired. Anything else (tampered, malformed, expired) is `null`.
 */
export async function verifySessionToken(
  token: string | undefined,
  secret: string | undefined
): Promise<SessionPayload | null> {
  const key = resolveSecret(secret);
  if (!token || !key) return null;

  const parts = token.split(".");
  if (parts.length !== 3) return null;

  const [headerSegment, payloadSegment, signatureSegment] = parts;

  const header = decodeSegment<{ alg?: string }>(headerSegment);
  if (!header || header.alg !== "HS256") return null;

  try {
    const cryptoKey = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(key),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["verify"]
    );

    const valid = await crypto.subtle.verify(
      "HMAC",
      cryptoKey,
      // Uint8Array works across the middleware sandbox; cast only to satisfy TS.
      base64UrlToBytes(signatureSegment) as BufferSource,
      new TextEncoder().encode(`${headerSegment}.${payloadSegment}`)
    );
    if (!valid) return null;
  } catch {
    return null;
  }

  const payload = decodeSegment<SessionPayload>(payloadSegment);
  if (!payload?.userId) return null;
  if (typeof payload.exp === "number" && payload.exp * 1000 <= Date.now()) {
    return null;
  }

  return payload;
}
