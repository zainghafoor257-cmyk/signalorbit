import { getSupabaseAdmin, isOwnerEmail } from '../../../lib/supabase';

export default async function handler(req, res) {
  const supabase = getSupabaseAdmin();

  if (req.method === 'GET') {
    try {
      const { data, error } = await supabase
        .from('posts')
        .select('*')
        .order('pinned', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(50);
      if (error) throw error;
      return res.status(200).json({ success: true, posts: data });
    } catch (e) {
      return res.status(500).json({ error: 'Failed to load posts' });
    }
  }

  if (req.method === 'POST') {
    const { userEmail, username, userName, text } = req.body;
    if (!text || !text.trim()) return res.status(400).json({ error: 'Post text required' });
    if (text.length > 500) return res.status(400).json({ error: 'Post too long (max 500 chars)' });

    try {
      const owner = isOwnerEmail(userEmail);
      const { data, error } = await supabase
        .from('posts')
        .insert({
          user_email: userEmail,
          username,
          user_name: userName,
          text: text.trim(),
          pinned: owner
        })
        .select()
        .single();
      if (error) throw error;
      return res.status(200).json({ success: true, post: data });
    } catch (e) {
      return res.status(500).json({ error: 'Failed to create post' });
    }
  }

  if (req.method === 'DELETE') {
    const { postId, userEmail } = req.body;
    if (!isOwnerEmail(userEmail)) return res.status(403).json({ error: 'Not authorized' });
    try {
      await supabase.from('posts').delete().eq('id', postId);
      return res.status(200).json({ success: true });
    } catch (e) {
      return res.status(500).json({ error: 'Failed to delete post' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
