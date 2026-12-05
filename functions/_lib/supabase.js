import { createClient } from '@supabase/supabase-js';

function required(env, name) {
  const value = env[name];
  if (!value) throw new Error(`Missing server environment variable: ${name}`);
  return value;
}

export function getAdminDb(env) {
  const url = required(env, 'SUPABASE_URL');
  const serviceRoleKey = required(env, 'SUPABASE_SERVICE_ROLE_KEY');
  return createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
}

export function getAuthClient(env) {
  const url = required(env, 'SUPABASE_URL');
  const anonKey = required(env, 'SUPABASE_ANON_KEY');
  return createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
}

export async function requireAdmin(request, env) {
  const header = request.headers.get('Authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) return { error: 'برای این عملیات باید وارد مدیریت شوی.', status: 401 };

  const auth = getAuthClient(env);
  const { data, error } = await auth.auth.getUser(token);
  if (error || !data?.user || data.user.app_metadata?.role !== 'admin') {
    return { error: 'دسترسی مدیریت تأیید نشد.', status: 403 };
  }
  return { user: data.user };
}

export function toClientProduct(row) {
  return {
    id: Number(row.id),
    name: row.name,
    cat: row.category,
    price: Number(row.price),
    old: Number(row.compare_at_price || 0),
    stock: Number(row.stock || 0),
    desc: row.description || '',
    size: (row.sizes || ['Free']).join(','),
    color: (row.colors || ['موکا']).join('،'),
    tag: row.tag || '',
    images: row.images || []
  };
}

export function fromClientProduct(body) {
  const sizes = String(body.size || 'Free').split(',').map(x => x.trim()).filter(Boolean);
  const colors = String(body.color || 'موکا').split(/[،,]/).map(x => x.trim()).filter(Boolean);
  return {
    name: String(body.name || '').trim().slice(0, 160),
    category: String(body.cat || 'زنانه').trim(),
    price: Math.max(0, Math.round(Number(body.price) || 0)),
    compare_at_price: Math.max(0, Math.round(Number(body.old) || 0)),
    stock: Math.max(0, Math.floor(Number(body.stock) || 0)),
    description: String(body.desc || '').trim().slice(0, 5000),
    sizes,
    colors,
    tag: String(body.tag || '').trim().slice(0, 80),
    images: Array.isArray(body.images) ? body.images : []
  };
}

export function json(data, status = 200) {
  return Response.json(data, {
    status,
    headers: { 'Cache-Control': 'no-store' }
  });
}

export function errorResponse(error, label, publicMessage) {
  // Detailed errors remain in Cloudflare logs; do not expose secrets to visitors.
  console.error(label, error);
  return json({ error: publicMessage }, 500);
}
