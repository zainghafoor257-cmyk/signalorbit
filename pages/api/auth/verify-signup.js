import { getSupabaseAdmin, isOwnerEmail } from '../../../lib/supabase';
import { hashPassword } from '../../../lib/auth-utils';

global.otpStore = global.otpStore || new Map();

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { email, otp, password } = req.body;

  if (!email || !otp || !password) return res.status(400).json({ error: 'Missing fields' });
  if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' });

  const record = global.otpStore.get(email);
  if (!record) return res.status(400).json({ error: 'No OTP found. Please request a new one.' });
  if (Date.now() > record.expiresAt) {
    global.otpStore.delete(email);
    return res.status(400).json({ error: 'OTP expired. Please request a new one.' });
  }
  if (record.otp !== otp) return res.status(400).json({ error: 'Incorrect OTP' });

  try {
    const supabase = getSupabaseAdmin();
    const passwordHash = await hashPassword(password);
    const owner = isOwnerEmail(email);

    const { data: newUser, error } = await supabase
      .from('users')
      .insert({
        name: record.name,
        email,
        username: record.username,
        password: passwordHash,
        is_owner: owner
      })
      .select()
      .single();

    if (error) throw error;

    global.otpStore.delete(email);

    // Never send password hash back to client
    const { password: _, ...safeUser } = newUser;
    return res.status(200).json({ success: true, user: safeUser });
  } catch (e) {
    return res.status(500).json({ error: 'Failed to create account' });
  }
}
