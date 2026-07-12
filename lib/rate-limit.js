// Simple in-memory rate limiter — protects against brute-force login attempts
// Resets on server restart (acceptable for this scale)
const attempts = new Map();

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes

export function checkRateLimit(key) {
  const now = Date.now();
  const record = attempts.get(key);

  if (!record) {
    attempts.set(key, { count: 1, firstAttempt: now });
    return { allowed: true };
  }

  if (now - record.firstAttempt > WINDOW_MS) {
    attempts.set(key, { count: 1, firstAttempt: now });
    return { allowed: true };
  }

  if (record.count >= MAX_ATTEMPTS) {
    const waitMs = WINDOW_MS - (now - record.firstAttempt);
    return { allowed: false, waitMinutes: Math.ceil(waitMs / 60000) };
  }

  record.count++;
  return { allowed: true };
}

export function resetRateLimit(key) {
  attempts.delete(key);
}
