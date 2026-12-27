# ساحة — حجز ملعب كرة القدم

واجهة عربية متجاوبة لحجز فترات الملعب اليومية، مبنية باستخدام Next.js وTypeScript وAxios.

## التشغيل محليًا

1. ثبّت Node.js 24 أو أحدث.
2. ثبّت الاعتماديات باستخدام `npm install`.
3. انسخ `.env.example` إلى `.env.local` واضبط `NEXT_PUBLIC_API_URL` عند الحاجة.
4. شغّل `npm run dev` وافتح `http://localhost:3000`.

## الأوامر

- `npm run dev` — تشغيل وضع التطوير.
- `npm run build` — إنشاء نسخة الإنتاج.
- `npm start` — تشغيل نسخة الإنتاج.
- `npm run lint` — فحص تنسيق وقواعد المشروع.

## بنية المشروع

```text
src/
├── app/                 # صفحات Next.js والتنسيقات العامة
├── components/
│   ├── auth/            # نافذة الدخول وإنشاء الحساب
│   ├── booking/         # اختيار التاريخ وعرض الفترات
│   └── landing/         # رأس الصفحة والواجهة التعريفية والتذييل
├── features/
│   ├── auth/            # أنواع الجلسة، API وحالة المستخدم
│   └── booking/         # أنواع الفترات، API وحالة الحجوزات
└── lib/                 # Axios المشترك ومساعدات التاريخ
```

## API

تُرسل الطلبات إلى `/api` ويحوّلها Next.js محليًا وCloudflare Worker في الإنتاج إلى `https://tasknael.onrender.com`. تستخدم الواجهة:

- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/google`
- `GET /auth/me`
- `PATCH /auth/me`
- `DELETE /auth/me` مع كلمة المرور الحالية أو رمز Google حديث
- `POST /auth/change-password`
- `POST /auth/logout-all`
- `GET /bookings/me?status=all&page=1&limit=20`
- `GET /admin?page=1&limit=25` مع فلتر اختياري `date`
- `GET /slots?date=YYYY-MM-DD`
- `POST /bookings` with `{ date, hour }`
- `DELETE /bookings/:id`

يحفظ التطبيق JWT في `localStorage` ويرسل الرمز تلقائيًا في ترويسة `Authorization: Bearer ...` للطلبات المحمية. يدعم رد الدخول حقول `token` أو `accessToken` أو `access_token` أو `jwt`، ويدعم الفترات كمصفوفة مباشرة أو داخل `slots` أو `data`.

## Cloudflare Workers

Next.js builds a static export into `out/`. The root `wrangler.jsonc` publishes that folder as Cloudflare Worker Static Assets and sends unmatched navigation paths to the SPA entry point. Requests under `/api/*` are forwarded by `src/worker.ts` to the fixed Render API origin, keeping browser requests same-origin and avoiding browser-side CORS failures.

1. Install dependencies with `npm install`.
2. Sign in to Cloudflare with `npx wrangler login`.
3. Check locally with `npm run preview`.
4. Publish with `npm run deploy`.

The deployment requires a Cloudflare account authorized in Wrangler.

Use `NEXT_PUBLIC_API_URL=/api` at build time or omit it. A direct API URL bypasses the proxy and requires the frontend origin in the backend's `CLIENT_ORIGIN`.

Set `NEXT_PUBLIC_GOOGLE_CLIENT_ID` before building using the public client ID in `.env.example`. Add the development and deployed origins to the Google OAuth client's authorized JavaScript origins. The backend must accept the same client ID.

The API uses UTC. The booking calendar and admin date filter combine two UTC dates to show an Istanbul calendar day. Cancellation uses the bookingId returned for each owned slot. The static /admin page requests booking data only after the admin role is verified. The backend must enforce admin access on every request.
