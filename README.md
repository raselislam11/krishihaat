# KrishiHaat Client

KrishiHaat-এর Next.js (App Router) ফ্রন্টএন্ড — বাংলাদেশের কৃষক/অপারেটরদের harvest ব্যাচ browse, pre-order, SSLCommerz পেমেন্ট, role-based dashboard এবং AI farm assistant।

## Features

- **Public site**: home, about, batch search/filter/sort/pagination, batch detail।
- **Auth**: email/password ও Google login/register (BetterAuth + MongoDB adapter), role select (`Buyer` / `Operator`), operator registration-এ farm name; login ছাড়া private page দেখা যায় না।
- **Buyer**: dashboard stats, নিজের order ও payment list, order form (whole kg, minimum order, stock limit, session info দিয়ে prefill), SSLCommerz redirect, payment success/fail/cancel পেজ, AI farm assistant, profile update।
- **Operator**: verification pending banner, dashboard stats, batch create/edit, নিজের batch list, dispatch/cancel/deliver action, batch-wise buyer order list ও summary, profile update (farm name সহ)।
- **Admin**: platform stats, monthly revenue bar chart (Recharts), crop CRUD + activate/deactivate, user list + role filter + operator verify/unverify, read-only batch list + status filter, transaction list + status filter + মোট valid revenue।
- **UX**: responsive navbar/footer, collapsible dashboard sidebar + mobile drawer, loading/error/empty states, toast notifications, Motion animations, Bengali comments।

## Tech stack

Next.js 16 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS v4, shadcn/base-nova, BetterAuth (MongoDB adapter + JWT plugin + Google), Motion, Recharts, sonner, lucide-react।

## Environment variables

`.env.example` কপি করে `.env.local` বানান:

| Variable | Description |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Express server URL (e.g. `http://localhost:5000`) |
| `MONGODB_URI` | BetterAuth-এর MongoDB connection string (database নাম সহ) |
| `MONGODB_DB_NAME` | Optional database name fallback |
| `BETTER_AUTH_SECRET` | কমপক্ষে ৩২ character এর random secret |
| `BETTER_AUTH_URL` | এই client app-এর URL (e.g. `http://localhost:3000`) |
| `GOOGLE_CLIENT_ID` | Google OAuth client id (optional) |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret (optional) |

Google OAuth ব্যবহার করলে Authorized redirect URI: `http://localhost:3000/api/auth/callback/google`।

## Local run

1. আগে `krishihaat-server` চালু করুন এবং `npm run seed` দিয়ে demo data বসান।
2. Client env সেট করুন:
   ```bash
   cp .env.example .env.local
   # .env.local এ MONGODB_URI, BETTER_AUTH_SECRET, BETTER_AUTH_URL বসান
   ```
3. ডিপেন্ডেন্সি ইনস্টল ও dev server:
   ```bash
   npm install
   npm run dev
   ```
4. ব্রাউজারে [http://localhost:3000](http://localhost:3000) খুলুন।

Google env খালি থাকলে build/dev-এ BetterAuth warning দেবে — email/password login স্বাভাবিকভাবে কাজ করবে।

## Scripts

- `npm run dev` — development server
- `npm run lint` — ESLint (React 19 hooks rules সহ)
- `npm run build` — production build (`BETTER_AUTH_SECRET` দরকার)
- `npm start` — production server

## Routes

| Route | Access | Description |
| --- | --- | --- |
| `/` | Public | Home: hero, categories, featured batches, how it works |
| `/batches` | Public | Search/category/district/sort/pagination |
| `/batches/[id]` | Public | Batch detail + buyer order form |
| `/about` | Public | Platform story ও কীভাবে কাজ করে |
| `/login`, `/register` | Guest | Email/password + Google auth |
| `/payment/success\|fail\|cancel` | Public | SSLCommerz ফলাফল পেজ |
| `/dashboard` | Logged-in | Role অনুযায়ী সঠিক dashboard-এ redirect |
| `/dashboard/user` | Buyer | Overview, recent orders |
| `/dashboard/user/orders` | Buyer | সব অর্ডার |
| `/dashboard/user/payments` | Buyer | সব পেমেন্ট |
| `/assistant` | Buyer | AI farm assistant chat |
| `/dashboard/operator` | Operator | Stats, verification banner, recent orders |
| `/dashboard/operator/add-batch` | Operator | নতুন batch form (verified only) |
| `/dashboard/operator/my-batches` | Operator | Batch list, status actions, delete |
| `/dashboard/operator/my-batches/[id]` | Operator | Batch detail + buyer order list |
| `/dashboard/operator/my-batches/[id]/edit` | Operator | Open batch edit |
| `/dashboard/admin` | Admin | Stats + monthly revenue chart |
| `/dashboard/admin/crops` | Admin | Crop CRUD |
| `/dashboard/admin/users` | Admin | Users, role filter, verify operators |
| `/dashboard/admin/batches` | Admin | Read-only all batches |
| `/dashboard/admin/transactions` | Admin | Payments + filters + revenue |
| `/dashboard/profile` | Logged-in | Name/photo/phone/district/address/farm name update |

## How auth & API calls work

- BetterAuth client (`lib/auth-client.ts`) session cookie রাখে এবং `authClient.token()` দিয়ে JWT নেয়।
- Protected API call `lib/api-client.ts`-এর `apiFetch` দিয়ে হয়: প্রতিবার BetterAuth JWT `Authorization: Bearer ...` header-এ যায়।
- Server (`krishihaat-server`) BetterAuth JWKS দিয়ে JWT যাচাই করে এবং DB থেকে role/isVerified পড়ে সিদ্ধান্ত নেয়।
- Dashboard-এর server layout গুলো `lib/auth-server.ts`-এর `requireSession` / `requireRole` দিয়ে role অনুযায়ী access নিয়ন্ত্রণ করে।

## Payment flow

1. Buyer batch detail-এ quantity দিয়ে order দেয় → server order তৈরি করে SSLCommerz gateway URL দেয়।
2. Client `window.location.assign(gatewayUrl)` করে SSLCommerz-এ যায়।
3. SSLCommerz server callback (`/api/payments/success|fail|cancel`) প্রসেস করে client-এর `/payment/...` পেজে redirect করে।
4. Success পেজ order/payment status দেখায়; stock না থাকলে server `refund_pending` status দেয় এবং পেজ সেটি স্পষ্টভাবে দেখায়।

## Project structure

```text
app/                  # App Router pages (public, auth, payment, dashboard, assistant)
components/
  layout/             # Navbar, footer
  dashboard/          # DashboardShell, StatCard, PageHeader, panels
  operator/           # BatchForm
  admin/              # RevenueChart
  batch-card.tsx, home-banner.tsx, order-form.tsx, ...
lib/
  auth.ts, auth-client.ts, auth-server.ts   # BetterAuth config ও guards
  api-client.ts, api.ts, use-api.ts         # API helpers ও GET hook
  constants.ts, types.ts, format.ts, ui.ts  # shared data/formatting
```

## Known notes

- Production build-এ `BETTER_AUTH_SECRET` env লাগে; না দিলে BetterAuth build-এ error/warning দেয়।
- `.env.local`-এ `MONGODB_URI`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` ছাড়া auth কাজ করবে না।
- Live MongoDB, SSLCommerz sandbox payment ও Gemini API আসল credentials ছাড়া end-to-end যাচাই করা যায় না।
- `next.config.ts`-এ remote image hostname restricted নয়, তাই যেকোনো `https` image URL ব্যবহার করা যায় (Next Image remotePatterns)।
