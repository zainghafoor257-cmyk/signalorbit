import { getSupabaseAdmin } from '../../../lib/supabase';

export default async function handler(req, res) {
  const supabase = getSupabaseAdmin();

  if (req.method === 'GET') {
    const { email } = req.query;
    try {
      const { data: following } = await supabase.from('follows').select('following_username').eq('follower_email', email);
      const { data: user } = await supabase.from('users').select('username').eq('email', email).single();
      const { data: followers } = user
        ? await supabase.from('follows').select('follower_email').eq('following_username', user.username)
        : { data: [] };
      return res.status(200).json({
        success: true,
        following: following?.map(f => f.following_username) || [],
        followersCount: followers?.length || 0
      });
    } catch (e) {
      return res.status(500).json({ error: 'Failed to load follow data' });
    }
  }

  if (req.method === 'POST') {
    const { followerEmail, followingUsername } = req.body;
    try {
      const { data: existing } = await supabase
        .from('follows')
        .select('*')
        .eq('follower_email', followerEmail)
        .eq('following_username', followingUsername)
        .single();

      if (existing) {
        await supabase.from('follows').delete().eq('id', existing.id);
        return res.status(200).json({ success: true, following: false });
      } else {
        await supabase.from('follows').insert({ follower_email: followerEmail, following_username: followingUsername });
        return res.status(200).json({ success: true, following: true });
      }
    } catch (e) {
      return res.status(500).json({ error: 'Failed to update follow status' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
