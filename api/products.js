import { getAdminDb, requireAdmin, toClientProduct, fromClientProduct } from './_lib/supabase.js';

export default async function handler(req, res) {
  try {
    const db = getAdminDb();
    if (req.method === 'GET') {
      const { data, error } = await db.from('products').select('*').eq('is_active', true).order('created_at', { ascending: false });
      if (error) throw error;
      return res.status(200).json({ products: (data || []).map(toClientProduct) });
    }
    if (req.method === 'POST') {
      const auth = await requireAdmin(req);
      if (auth.error) return res.status(auth.status).json({ error: auth.error });
      const product = fromClientProduct(req.body || {});
      if (!product.name || !['زنانه', 'مردانه', 'اکسسوری'].includes(product.category)) {
        return res.status(400).json({ error: 'نام محصول و دسته‌بندی معتبر الزامی است.' });
      }
      const { data, error } = await db.from('products').insert(product).select('*').single();
      if (error) throw error;
      return res.status(201).json({ product: toClientProduct(data) });
    }
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error('products API:', error);
    return res.status(500).json({ error: 'خطای سرور یا تنظیمات دیتابیس. تنظیمات Supabase را بررسی کن.' });
  }
}
