import { getAuthClient, json, errorResponse } from '../../_lib/supabase.js';

export async function onRequest({ request, env }) {
  if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  try {
    let body;
    try { body = await request.json(); }
    catch { return json({ error: 'بدنه درخواست معتبر نیست.' }, 400); }

    const email = String(body?.email || '').trim();
    const password = String(body?.password || '');
    if (!email || !password) {
      return json({ error: 'ایمیل و رمز عبور الزامی است.' }, 400);
    }

    const auth = getAuthClient(env);
    const { data, error } = await auth.auth.signInWithPassword({ email, password });
    if (error || !data?.session) {
      return json({ error: 'ایمیل یا رمز عبور اشتباه است.' }, 401);
    }

    if (data.user.app_metadata?.role !== 'admin') {
      await auth.auth.signOut();
      return json({ error: 'این حساب دسترسی مدیریت ندارد.' }, 403);
    }

    return json({
      access_token: data.session.access_token,
      expires_at: data.session.expires_at
    });
  } catch (error) {
    return errorResponse(error, 'auth login API:', 'ورود انجام نشد. تنظیمات Supabase را بررسی کن.');
  }
}
