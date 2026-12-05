# راه‌اندازی بک‌اند JAHANI MEZON روی Cloudflare Pages

## وضعیت Supabase
جدول `public.products` در پروژه فعلی ساخته شده است؛ نیازی نیست SQL اولیه را دوباره اجرا کنی. فایل `supabase/schema.sql` فقط برای مرجع و راه‌اندازی پروژه تازه نگه داشته شده است.

## ۱) ساخت مدیر
در Supabase → Authentication → Users یک کاربر بساز. سپس در SQL Editor ایمیل او را جایگزین کن و اجرا کن:

```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
where email = 'YOUR_ADMIN_EMAIL';
```

پس از آن یک بار از مدیریت خارج و دوباره وارد شو.

## ۲) انتشار Cloudflare Pages
- مخزن GitHub حاوی این فایل‌ها را به Cloudflare Pages متصل کن.
- Framework preset: `None`
- Build command: خالی
- Build output directory: `.`
- فایل‌های `functions/` باید در ریشه پروژه کنار `index.html` باشند.

## ۳) متغیرهای محیطی Cloudflare
در Settings → Variables and Secrets برای Production این مقادیر را اضافه کن:
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (حتماً Secret)

مقادیر را از تنظیمات API پروژه Supabase بردار. هیچ‌کدام را داخل کد مرورگر قرار نده و کلید service role را در GitHub یا چت نفرست. بعد از ذخیره متغیرها، Deploy جدید انجام بده.

## ۴) تست
آدرس `/api/products` را باز کن. پاسخ موفق باید JSON با کلید `products` باشد. اگر خطای تنظیمات دیدی، نام متغیرها و محیط Production را بررسی کن؛ مقدار کلیدها را برای کسی ارسال نکن.

## محدودیت‌ها
در این مرحله فقط محصولات و ورود مدیر ویرایش/حذف محصول به بک‌اند متصل هستند. سفارش، پرداخت، مشتریان و آپلود تصاویر هنوز عملیاتی نیستند.
