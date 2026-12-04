# راهنمای اتصال بک‌اند JAHANI

این سند برای اتصال رابط کاربری فعلی به بک‌اند واقعی نوشته شده است. مسیرهای زیر قرارداد پیشنهادی‌اند و تا زمان پیاده‌سازی API فعال نیستند.

## API پیشنهادی
| متد | مسیر | کاربرد |
|---|---|---|
| GET | `/api/products` | فهرست محصولات و فیلترها |
| GET | `/api/products/:id` | جزئیات محصول |
| POST | `/api/auth/register` | ثبت‌نام مشتری |
| POST | `/api/auth/login` | ورود مشتری |
| POST | `/api/auth/logout` | خروج مشتری |
| GET | `/api/me` | پروفایل کاربر واردشده |
| GET | `/api/cart` | دریافت سبد کاربر |
| PUT | `/api/cart` | همگام‌سازی سبد خرید |
| POST | `/api/orders` | ایجاد سفارش و رزرو موجودی |
| GET | `/api/orders` | سفارش‌های مشتری |
| POST | `/api/payments/create` | ایجاد درخواست پرداخت |
| GET | `/api/payments/verify` | تأیید نتیجه پرداخت از درگاه |
| GET/POST/PATCH/DELETE | `/api/admin/products` | مدیریت محصولات |
| GET/PATCH | `/api/admin/orders` | مدیریت سفارش‌ها |
| GET/PATCH | `/api/admin/settings` | تنظیمات فروشگاه |

## داده‌های اصلی
### Product
`id`, `slug`, `name`, `description`, `category`, `price`, `compare_at_price`, `stock`, `sizes`, `colors`, `images`, `is_active`, `created_at`

### Order
`id`, `user_id` (nullable برای خرید مهمان), `customer_name`, `phone`, `province`, `city`, `address`, `postal_code`, `note`, `items`, `subtotal`, `discount_total`, `shipping_cost`, `payable_total`, `status`, `payment_status`, `created_at`

### Order item
`product_id`, `product_name_snapshot`, `variant_size`, `variant_color`, `quantity`, `unit_price`, `line_total`

### Store settings
`store_name`, `announcement`, `homepage_content`, `theme`, `social_links`, `shipping_rules`, `discount_rules`, `contact_info`

## قواعد حیاتی
1. مبلغ پرداختی باید فقط در سرور از قیمت جاری محصولات محاسبه شود.
2. هنگام ثبت سفارش، موجودی باید اتمیک کنترل و رزرو/کسر شود تا فروش بیش از موجودی رخ ندهد.
3. سفارش فقط پس از callback معتبر و Verify سمت سرور درگاه، پرداخت‌شده محسوب شود.
4. اطلاعات کارت بانکی نباید در سایت ذخیره یا پردازش شود؛ کاربر به صفحه امن درگاه هدایت شود.
5. دسترسی `/api/admin/*` باید با نقش مدیر و session/token امن در سرور محافظت شود.
6. تصاویر محصولات باید در فضای ذخیره‌سازی پایدار نگهداری شوند؛ مسیر فایل محلی مرورگر کافی نیست.
7. اعتبارسنجی شماره موبایل، آدرس، تعداد، سایز، رنگ و کد تخفیف سمت سرور الزامی است.
8. برای جلوگیری از ثبت دوباره سفارش، از idempotency key استفاده شود.
9. نرخ درخواست، CSRF (در صورت استفاده از cookie session)، XSS، SQL injection و ثبت رویدادهای مدیریتی کنترل شوند.

## اتصال فرانت‌اند
در `js/app.js` بخش‌های فعلی `localStorage` باید به درخواست‌های `fetch('/api/...')` تبدیل شوند. ابتدا API محصولات و تصاویر را متصل کن، سپس احراز هویت، سبد همگام‌شده، سفارش و در نهایت درگاه پرداخت را اضافه کن.

## متغیرهای محیطی نمونه در Vercel
نام دقیق متغیرها با انتخاب سرویس تغییر می‌کند؛ نمونه: `DATABASE_URL`, `AUTH_SECRET`, `STORAGE_BUCKET`, `PAYMENT_MERCHANT_ID`, `APP_BASE_URL`. این مقادیر نباید در فایل‌های عمومی قرار بگیرند.


## وضعیت پیاده‌سازی فعلی
در بسته فعلی، API محصولات (`GET/POST /api/products`)، ویرایش/حذف مدیریت (`PATCH/DELETE /api/admin/products/:id`) و ورود مدیر (`POST /api/auth/login`) پیاده‌سازی شده‌اند. راه‌اندازی Supabase و متغیرهای محیطی در `BACKEND-SETUP-FA.md` توضیح داده شده است. سایر APIهای جدول بالا هنوز پیاده‌سازی نشده‌اند.
