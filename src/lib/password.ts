export type PasswordStrength = "empty" | "weak" | "medium" | "strong";

export const PASSWORD_MIN_LENGTH = 8;

export interface PasswordCheck {
  id: "length" | "case" | "number" | "symbol";
  label: string;
  passed: boolean;
}

export interface PasswordAnalysis {
  strength: PasswordStrength;
  /** 0 = empty, 1 = weak, 2 = medium, 3 = strong */
  score: 0 | 1 | 2 | 3;
  percent: number;
  checks: PasswordCheck[];
  isCommon: boolean;
}

const COMMON_PASSWORDS = new Set([
  "password",
  "password1",
  "password123",
  "passw0rd",
  "12345678",
  "123456789",
  "1234567890",
  "qwerty123",
  "qwertyuiop",
  "iloveyou",
  "welcome1",
  "admin123",
  "letmein1",
  "abc12345",
  "football",
  "monkey123",
  "dragon123",
  "sunshine",
  "princess1",
  "dailyvibe",
]);

/**
 * Scores a password on length + character variety.
 * Shared by the register form and the API so the UI and the backend
 * always agree on what "weak", "medium" and "strong" mean.
 */
export function analyzePassword(password: string): PasswordAnalysis {
  const pw = password || "";

  const checks: PasswordCheck[] = [
    {
      id: "length",
      label: `At least ${PASSWORD_MIN_LENGTH} characters`,
      passed: pw.length >= PASSWORD_MIN_LENGTH,
    },
    {
      id: "case",
      label: "Upper and lower case letters",
      passed: /[a-z]/.test(pw) && /[A-Z]/.test(pw),
    },
    {
      id: "number",
      label: "At least one number",
      passed: /\d/.test(pw),
    },
    {
      id: "symbol",
      label: "At least one symbol ( ! @ # $ % )",
      passed: /[^A-Za-z0-9\s]/.test(pw),
    },
  ];

  const passedCount = checks.filter((c) => c.passed).length;
  const isCommon = COMMON_PASSWORDS.has(pw.toLowerCase());
  const isLong = pw.length >= 12;

  let strength: PasswordStrength = "empty";
  if (pw.length > 0) {
    if (isCommon || pw.length < PASSWORD_MIN_LENGTH || passedCount <= 1) {
      strength = "weak";
    } else if (passedCount >= 4 || (passedCount >= 3 && isLong)) {
      strength = "strong";
    } else {
      strength = "medium";
    }
  }

  const score: 0 | 1 | 2 | 3 =
    strength === "empty" ? 0 : strength === "weak" ? 1 : strength === "medium" ? 2 : 3;

  return {
    strength,
    score,
    percent: (score / 3) * 100,
    checks,
    isCommon,
  };
}

export type ConfirmState = "idle" | "match" | "mismatch";

/** Live comparison between the password and the retyped confirmation. */
export function getConfirmState(password: string, confirmPassword: string): ConfirmState {
  if (!confirmPassword) return "idle";
  return password === confirmPassword ? "match" : "mismatch";
}
