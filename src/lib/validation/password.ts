// Pure password-strength scoring, shared by the zod schemas (must stay
// framework-free so validation can run anywhere) and the PasswordStrength meter
// (client). No React / motion imports here on purpose.

export type PasswordStrengthLevel = 0 | 1 | 2 | 3 | 4 | 5;

/**
 * Bucket a password into five tiers (1 Very weak → 5 Very strong). One point
 * each for reaching 10 and 12 characters, mixing upper- and lower-case,
 * including a digit, and including a symbol; the 0–5 total maps to a tier (0
 * and 1 both read as "very weak"). Returns 0 only for an empty password.
 */
export function scorePasswordStrength(password: string): PasswordStrengthLevel {
  if (!password) return 0;
  let points = 0;
  if (password.length >= PASSWORD_MIN_LENGTH) points++;
  if (password.length >= 12) points++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) points++;
  if (/\d/.test(password)) points++;
  if (/[^A-Za-z0-9]/.test(password)) points++;
  return Math.max(1, points) as PasswordStrengthLevel;
}

/** Minimum tier accepted for scoring display. */
export const MIN_PASSWORD_STRENGTH: PasswordStrengthLevel = 3;

export const PASSWORD_MIN_LENGTH = 10;

export interface PasswordRuleResult {
  id: "length" | "uppercase" | "number" | "special";
  label: string;
  met: boolean;
}

/**
 * Evaluate the required password rules (mirrored on the server in
 * Pet-Pod-BE/src/common/validators/is-strong-password.validator.ts).
 */
export function checkPasswordRules(
  password: string,
  minLength = PASSWORD_MIN_LENGTH,
): PasswordRuleResult[] {
  return [
    {
      id: "length",
      label: `At least ${minLength} characters`,
      met: password.length >= minLength,
    },
    {
      id: "uppercase",
      label: "One uppercase letter (A-Z)",
      met: /[A-Z]/.test(password),
    },
    {
      id: "number",
      label: "One number (0-9)",
      met: /\d/.test(password),
    },
    {
      id: "special",
      label: "One special character (!@#$...)",
      met: /[^A-Za-z0-9]/.test(password),
    },
  ];
}

/** Whether a password satisfies all required character and length rules. */
export function isPasswordStrongEnough(
  password: string,
  minLength = PASSWORD_MIN_LENGTH,
): boolean {
  return checkPasswordRules(password, minLength).every((rule) => rule.met);
}
