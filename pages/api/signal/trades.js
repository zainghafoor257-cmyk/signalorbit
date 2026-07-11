import { getSupabaseAdmin } from '../../../lib/supabase';

export default async function handler(req, res) {
  const supabase = getSupabaseAdmin();

  if (req.method === 'GET') {
    const { email } = req.query;
    try {
      const { data, error } = await supabase
        .from('trades')
        .select('*')
        .eq('user_email', email)
        .order('created_at', { ascending: false })
        .limit(50);
      if (error) throw error;
      return res.status(200).json({ success: true, trades: data });
    } catch (e) {
      return res.status(500).json({ error: 'Failed to load trades' });
    }
  }

  if (req.method === 'POST') {
    const { userEmail, pair, direction, pnl, rr, status } = req.body;
    try {
      const { data, error } = await supabase
        .from('trades')
        .insert({ user_email: userEmail, pair, direction, pnl, rr, status })
        .select()
        .single();
      if (error) throw error;
      return res.status(200).json({ success: true, trade: data });
    } catch (e) {
      return res.status(500).json({ error: 'Failed to save trade' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
