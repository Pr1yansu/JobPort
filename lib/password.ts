import crypto from "crypto";

/**
 * Passwords are stored as "scrypt:<salt>:<key>". Older accounts still have a bare
 * SHA-256 hash; it is replaced the next time they sign in (see auth.config.ts).
 */
const KEY_LENGTH = 64;

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const key = crypto.scryptSync(password, salt, KEY_LENGTH).toString("hex");
  return `scrypt:${salt}:${key}`;
}

export function comparePasswords(password: string, stored: string): boolean {
  if (isOldHash(stored)) {
    const hash = crypto.createHash("sha256").update(password).digest("hex");
    return sameText(hash, stored);
  }

  const [, salt, key] = stored.split(":");
  const attempt = crypto.scryptSync(password, salt, KEY_LENGTH).toString("hex");
  return sameText(attempt, key);
}

export function isOldHash(stored: string): boolean {
  return !stored.startsWith("scrypt:");
}

function sameText(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}
