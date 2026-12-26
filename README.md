# ساحة — حجز ملعب كرة القدم

واجهة عربية متجاوبة لحجز فترات الملعب اليومية، مبنية باستخدام Next.js وTypeScript وAxios.

## التشغيل محليًا

1. ثبّت Node.js 20 أو أحدث.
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

القيمة الافتراضية للخادم هي `https://tasknael.onrender.com`. تستخدم الواجهة:

- `POST /auth/register`
- `POST /auth/login`
- `GET /slots?date=YYYY-MM-DD`
- `POST /bookings` with `{ date, hour }`
- `DELETE /bookings/:id`

يحفظ التطبيق JWT والجلسة في `localStorage` ويرسل الرمز تلقائيًا في ترويسة `Authorization: Bearer ...` للطلبات المحمية. يدعم رد الدخول حقول `token` أو `accessToken` أو `access_token` أو `jwt`، ويدعم الفترات كمصفوفة مباشرة أو داخل `slots` أو `data`.

## Cloudflare Workers

Next.js builds a static export into `out/`. The root `wrangler.jsonc` publishes that folder as Cloudflare Worker Static Assets and sends unmatched navigation paths to the SPA entry point. Requests under `/api/*` are forwarded by `src/worker.ts` to the fixed Render API origin, keeping browser requests same-origin and avoiding browser-side CORS failures.

1. Install dependencies with `npm install`.
2. Sign in to Cloudflare with `npx wrangler login`.
3. Check locally with `npm run preview`.
4. Publish with `npm run deploy`.

The deployment requires a Cloudflare account authorized in Wrangler. The frontend uses `https://tasknael.onrender.com` as its Axios base URL by default. Set `NEXT_PUBLIC_API_URL` to that Render URL in Cloudflare build variables or keep the default. The Worker also supports a same-origin `/api` proxy if `NEXT_PUBLIC_API_URL` is explicitly set to `/api`.

Set the backend CORS `CLIENT_ORIGIN` to the deployed frontend origin (the `workers.dev` URL or your custom domain).
