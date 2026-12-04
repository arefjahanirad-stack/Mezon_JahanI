import { getAuthClient } from '../_lib/supabase.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  try {
    const email = String(req.body?.email || '').trim();
    const password = String(req.body?.password || '');
    if (!email || !password) return res.status(400).json({ error: 'ایمیل و رمز عبور الزامی است.' });
    const auth = getAuthClient();
    const { data, error } = await auth.auth.signInWithPassword({ email, password });
    if (error || !data?.session) return res.status(401).json({ error: 'ایمیل یا رمز عبور اشتباه است.' });
    if (data.user.app_metadata?.role !== 'admin') {
      await auth.auth.signOut();
      return res.status(403).json({ error: 'این حساب دسترسی مدیریت ندارد.' });
    }
    return res.status(200).json({ access_token: data.session.access_token, expires_at: data.session.expires_at });
  } catch (error) {
    console.error('auth login API:', error);
    return res.status(500).json({ error: 'ورود انجام نشد. تنظیمات Supabase را بررسی کن.' });
  }
}
