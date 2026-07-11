import { getSupabaseAdmin } from '../../../lib/supabase';

export default async function handler(req, res) {
  const supabase = getSupabaseAdmin();

  if (req.method === 'GET') {
    const { email } = req.query;
    try {
      const { data, error } = await supabase.from('prop_accounts').select('*').eq('user_email', email);
      if (error) throw error;
      return res.status(200).json({ success: true, accounts: data });
    } catch (e) {
      return res.status(500).json({ error: 'Failed to load accounts' });
    }
  }

  if (req.method === 'POST') {
    const { userEmail, firm, atype, size, ddd, mdd, tgt } = req.body;
    try {
      const { data, error } = await supabase
        .from('prop_accounts')
        .insert({ user_email: userEmail, firm, atype, size, ddd, mdd, tgt })
        .select()
        .single();
      if (error) throw error;
      return res.status(200).json({ success: true, account: data });
    } catch (e) {
      return res.status(500).json({ error: 'Failed to save account' });
    }
  }

  if (req.method === 'DELETE') {
    const { accountId } = req.body;
    try {
      await supabase.from('prop_accounts').delete().eq('id', accountId);
      return res.status(200).json({ success: true });
    } catch (e) {
      return res.status(500).json({ error: 'Failed to delete account' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
