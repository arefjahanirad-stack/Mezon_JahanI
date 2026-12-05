import {
  getAdminDb, requireAdmin, toClientProduct, fromClientProduct, json, errorResponse
} from '../../../_lib/supabase.js';

export async function onRequest({ request, env, params }) {
  try {
    const auth = await requireAdmin(request, env);
    if (auth.error) return json({ error: auth.error }, auth.status);

    const id = Number(params.id);
    if (!Number.isSafeInteger(id) || id < 1) {
      return json({ error: 'شناسه محصول معتبر نیست.' }, 400);
    }

    const db = getAdminDb(env);

    if (request.method === 'PATCH') {
      let body;
      try { body = await request.json(); }
      catch { return json({ error: 'بدنه درخواست معتبر نیست.' }, 400); }

      const product = fromClientProduct(body || {});
      if (!product.name || !['زنانه', 'مردانه', 'اکسسوری'].includes(product.category)) {
        return json({ error: 'نام محصول و دسته‌بندی معتبر الزامی است.' }, 400);
      }

      const { data, error } = await db.from('products')
        .update(product).eq('id', id).select('*').single();
      if (error) throw error;
      return json({ product: toClientProduct(data) });
    }

    if (request.method === 'DELETE') {
      const { error } = await db.from('products').delete().eq('id', id);
      if (error) throw error;
      return json({ success: true });
    }

    return json({ error: 'Method not allowed' }, 405);
  } catch (error) {
    return errorResponse(error, 'admin products API:', 'عملیات محصول انجام نشد. تنظیمات دیتابیس را بررسی کن.');
  }
}
