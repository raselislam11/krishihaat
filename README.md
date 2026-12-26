# KrishiHaat Client

Next.js App Router, TypeScript, Tailwind CSS এবং shadcn/ui দিয়ে তৈরি KrishiHaat ক্লায়েন্ট।

## Local run

1. `.env.example` থেকে `.env.local` তৈরি করুন:
   ```bash
   cp .env.example .env.local
   ```
2. ডিপেন্ডেন্সি ইতিমধ্যে ইনস্টল করা আছে; নতুন করে দরকার হলে:
   ```bash
   npm install
   ```
3. ডেভেলপমেন্ট সার্ভার চালু করুন:
   ```bash
   npm run dev
   ```
4. ব্রাউজারে [http://localhost:3000](http://localhost:3000) খুলুন। হোম পেজে সার্ভারের `/api/health` ফলাফল দেখা যাবে, তাই সার্ভারও চালু থাকতে হবে।

## Scripts

- `npm run dev` — ডেভেলপমেন্ট সার্ভার
- `npm run lint` — ESLint
- `npm run build` — প্রোডাকশন বিল্ড
- `npm start` — প্রোডাকশন সার্ভার
