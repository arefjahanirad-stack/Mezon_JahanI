# JAHANI MEZON — Cloudflare Pages + Functions

این نسخه برای میزبانی روی **Cloudflare Pages** آماده شده است. فایل‌های HTML/CSS/JS به‌صورت سایت استاتیک منتشر می‌شوند و APIهای موجود از طریق Cloudflare Pages Functions اجرا می‌شوند. دیتابیس و احراز هویت همچنان در Supabase باقی می‌مانند.

## ساختار مهم
- `index.html`, `css/`, `js/` — ظاهر و تعاملات سایت
- `functions/api/products.js` — دریافت و افزودن محصول
- `functions/api/auth/login.js` — ورود مدیر
- `functions/api/admin/products/[id].js` — ویرایش و حذف محصول
- `functions/_lib/supabase.js` — اتصال امن سمت سرور به Supabase
- `supabase/schema.sql` — ساخت جدول محصولات (در پروژه Supabase فعلی قبلاً اجرا شده است)
- `wrangler.toml` — تنظیمات Cloudflare Pages

## انتشار از GitHub
1. محتوای این پوشه را در ریشه همان مخزن GitHub قرار بده و Commit/Push کن.
2. در Cloudflare وارد Workers & Pages شو و Create application → Pages → Connect to Git را انتخاب کن.
3. مخزن `Mezon_JahanI` را انتخاب کن.
4. Framework preset را روی `None` قرار بده.
5. Build command را خالی بگذار و Build output directory را `.` قرار بده.
6. پروژه را Deploy کن.

اگر پروژه Pages از قبل ساخته شده، به‌جای ساخت پروژه جدید می‌توانی تنظیمات Build آن را مطابق بندهای بالا تغییر بدهی.

## متغیرهای محیطی
در Cloudflare Pages → Settings → Variables and Secrets این سه مقدار را برای محیط Production تعریف کن:
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

کلید `SUPABASE_SERVICE_ROLE_KEY` را حتماً به‌صورت Secret ذخیره کن. این کلید فقط در Functions سمت سرور استفاده می‌شود و نباید در HTML، فایل‌های JS مرورگر، GitHub یا چت قرار بگیرد. پس از افزودن یا تغییر متغیرها، یک بار دیگر Deploy کن تا در اجرای Functions اعمال شوند.

## تنظیم حساب مدیر در Supabase
در Supabase → Authentication → Users یک کاربر بساز. سپس در SQL Editor ایمیل مدیر را در دستور زیر جایگزین و اجرا کن:

```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
where email = 'YOUR_ADMIN_EMAIL';
```

بعد از تغییر نقش، از پنل مدیریت خارج شو و دوباره وارد شو تا توکن جدید دریافت شود.

## آزمایش پس از انتشار
- `https://YOUR-PAGES-DOMAIN/api/products` باید JSON برگرداند.
- صفحه ورود مدیریت باید با حسابی که نقش `admin` دارد وارد شود.
- افزودن، ویرایش و حذف محصول باید در جدول `public.products` ثبت شود.

## وضعیت واقعی این نسخه
این نسخه فقط API فهرست محصولات، افزودن/ویرایش/حذف محصول و ورود مدیر را دارد. سفارش واقعی، پرداخت، حساب مشتری، سبد خرید همگام‌شده بین دستگاه‌ها، آپلود پایدار تصاویر و مدیریت کامل محتوا هنوز پیاده‌سازی نشده‌اند. پیام‌های رابط کاربری نیز در بعضی از این بخش‌ها حالت راهنما/نمایشی دارند؛ تا زمان ساخت APIهای مربوطه نباید برای دریافت سفارش و وجه واقعی استفاده شود.

## توسعه محلی
```bash
npm install
npm run dev
```
برای اجرای محلی، متغیرهای Supabase را با فایل `.dev.vars` در ریشه پروژه تنظیم کن. این فایل را Commit نکن:
```toml
SUPABASE_URL = "https://YOUR_PROJECT.supabase.co"
SUPABASE_ANON_KEY = "YOUR_ANON_KEY"
SUPABASE_SERVICE_ROLE_KEY = "YOUR_SERVICE_ROLE_KEY"
```
