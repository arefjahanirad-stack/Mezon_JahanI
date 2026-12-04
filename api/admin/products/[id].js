import { getAdminDb, requireAdmin, toClientProduct, fromClientProduct } from '../../_lib/supabase.js';

export default async function handler(req, res) {
  try {
    const auth = await requireAdmin(req);
    if (auth.error) return res.status(auth.status).json({ error: auth.error });
    const id = Number(req.query.id);
    if (!Number.isSafeInteger(id) || id < 1) return res.status(400).json({ error: 'شناسه محصول معتبر نیست.' });
    const db = getAdminDb();
    if (req.method === 'PATCH') {
      const product = fromClientProduct(req.body || {});
      if (!product.name || !['زنانه', 'مردانه', 'اکسسوری'].includes(product.category)) {
        return res.status(400).json({ error: 'نام محصول و دسته‌بندی معتبر الزامی است.' });
      }
      const { data, error } = await db.from('products').update(product).eq('id', id).select('*').single();
      if (error) throw error;
      return res.status(200).json({ product: toClientProduct(data) });
    }
    if (req.method === 'DELETE') {
      const { error } = await db.from('products').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ success: true });
    }
    res.setHeader('Allow', 'PATCH, DELETE');
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error('admin products API:', error);
    return res.status(500).json({ error: 'عملیات محصول انجام نشد. تنظیمات دیتابیس را بررسی کن.' });
  }
}
