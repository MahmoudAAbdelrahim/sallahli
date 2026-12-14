# صلّحلي (sallahli-app)

صيانة أجهزة بضمان مكتوب: طلب صيانة، تتبّع، شات مع الفني، ولوحة إدارة للمحل.

## Stack

- Next.js 15 (App Router) + React 19 + TypeScript + Tailwind 4
- Postgres (Neon) عبر `pg`، بدون ORM. السكيما في `scripts/schema.sql`
- مصادقة: scrypt للباسورد + جلسات على السيرفر (توكن عشوائي في كوكي httpOnly، والـ hash بس في الداتابيز)
- صلاحيات على السيرفر في كل صفحة وكل API، مش في الواجهة

## Roles

- `customer`: يسجّل بنفسه، ويشوف طلباته وشاته بس.
- `workshop`: حساب إدارة واحد للمحل. مش متاح للتسجيل من الموقع.

## Local

```bash
cp .env.example .env.local   # حط DATABASE_URL و AUTH_SECRET
npm install
npm run db:migrate           # node scripts/migrate.mjs
npm run db:seed              # بيانات تجريبية (--reset لتفريغ الداتابيز)
npm run dev
```

## Environment

| name | purpose |
| --- | --- |
| `DATABASE_URL` | Postgres connection string (sslmode=require) |
| `AUTH_SECRET` | reserved for signing; sessions are DB-backed |
| `S3_ENDPOINT` / `S3_REGION` / `S3_BUCKET` / `S3_ACCESS_KEY_ID` / `S3_SECRET_ACCESS_KEY` | Neon object storage for image uploads (optional: without them the site falls back to URL + library) |

مفيش أي مفتاح أو باسورد في الريبو. القيم الحقيقية في Vercel env vars (نوعها Secret).
