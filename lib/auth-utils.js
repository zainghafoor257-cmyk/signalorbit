import bcrypt from 'bcryptjs';

export async function hashPassword(password) {
  const salt = await bcrypt.genSalt(12);
  return bcrypt.hash(password, salt);
}

export async function verifyPassword(password, hash) {
  return bcrypt.compare(password, hash);
}

export function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export function isValidUsername(username) {
  return /^[a-z0-9_.]{3,20}$/.test(username);
}

export function sanitizeUsername(raw) {
  return raw.toLowerCase().replace(/[^a-z0-9_.]/g, '').slice(0, 20);
}
