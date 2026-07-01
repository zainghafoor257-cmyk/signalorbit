import { getSupabaseAdmin, isOwnerEmail } from '../../../lib/supabase';

export default async function handler(req, res) {
  const supabase = getSupabaseAdmin();
  const { action, postId, userEmail, voteType } = req.body;

  try {
    if (action === 'vote') {
      const { data: existing } = await supabase
        .from('post_votes')
        .select('*')
        .eq('post_id', postId)
        .eq('voter_email', userEmail)
        .single();

      if (existing) {
        if (existing.vote_type === voteType) {
          // Remove vote
          await supabase.from('post_votes').delete().eq('id', existing.id);
          const col = voteType === 'agree' ? 'agree_count' : 'disagree_count';
          const { data: post } = await supabase.from('posts').select(col).eq('id', postId).single();
          await supabase.from('posts').update({ [col]: Math.max(0, post[col] - 1) }).eq('id', postId);
        } else {
          // Switch vote
          await supabase.from('post_votes').update({ vote_type: voteType }).eq('id', existing.id);
          const oldCol = existing.vote_type === 'agree' ? 'agree_count' : 'disagree_count';
          const newCol = voteType === 'agree' ? 'agree_count' : 'disagree_count';
          const { data: post } = await supabase.from('posts').select('agree_count, disagree_count').eq('id', postId).single();
          await supabase.from('posts').update({
            [oldCol]: Math.max(0, post[oldCol] - 1),
            [newCol]: post[newCol] + 1
          }).eq('id', postId);
        }
      } else {
        await supabase.from('post_votes').insert({ post_id: postId, voter_email: userEmail, vote_type: voteType });
        const col = voteType === 'agree' ? 'agree_count' : 'disagree_count';
        const { data: post } = await supabase.from('posts').select(col).eq('id', postId).single();
        await supabase.from('posts').update({ [col]: post[col] + 1 }).eq('id', postId);
      }
      return res.status(200).json({ success: true });
    }

    if (action === 'pin') {
      if (!isOwnerEmail(userEmail)) return res.status(403).json({ error: 'Not authorized' });
      const { data: post } = await supabase.from('posts').select('pinned').eq('id', postId).single();
      await supabase.from('posts').update({ pinned: !post.pinned }).eq('id', postId);
      return res.status(200).json({ success: true });
    }

    return res.status(400).json({ error: 'Invalid action' });
  } catch (e) {
    return res.status(500).json({ error: 'Action failed' });
  }
}
