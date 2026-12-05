import {
  getAdminDb, requireAdmin, toClientProduct, fromClientProduct, json, errorResponse
} from '../_lib/supabase.js';

export async function onRequest({ request, env }) {
  try {
    const db = getAdminDb(env);
    if (request.method === 'GET') {
      const { data, error } = await db.from('products')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return json({ products: (data || []).map(toClientProduct) });
    }

    if (request.method === 'POST') {
      const auth = await requireAdmin(request, env);
      if (auth.error) return json({ error: auth.error }, auth.status);

      let body;
      try { body = await request.json(); }
      catch { return json({ error: 'بدنه درخواست معتبر نیست.' }, 400); }

      const product = fromClientProduct(body || {});
      if (!product.name || !['زنانه', 'مردانه', 'اکسسوری'].includes(product.category)) {
        return json({ error: 'نام محصول و دسته‌بندی معتبر الزامی است.' }, 400);
      }
      const { data, error } = await db.from('products').insert(product).select('*').single();
      if (error) throw error;
      return json({ product: toClientProduct(data) }, 201);
    }

    return json({ error: 'Method not allowed' }, 405);
  } catch (error) {
    return errorResponse(error, 'products API:', 'خطای سرور یا تنظیمات دیتابیس. تنظیمات Supabase را بررسی کن.');
  }
}
