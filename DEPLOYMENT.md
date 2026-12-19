# Cornea OS — Deployment Guide

## 1. Prerequisites
- Node.js 20+
- A Supabase project (PostgreSQL + Auth + Storage)
- A commercial-use frontend host (e.g., Vercel, Netlify, or Cloudflare Pages)

## 2. Environment Variables
Copy `.env.example` to `.env`:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-public-anon-key
```
Never place `SUPABASE_SERVICE_ROLE_KEY` in frontend environment variables.

## 3. Database Setup
1. Open the Supabase SQL Editor (or use the Supabase CLI).
2. Execute `supabase/migrations/0001_initial_schema.sql`.
3. Create private storage buckets: `prescriptions`, `receipts`, `products`.
4. Configure Auth email/password sign-in and optional TOTP MFA for the owner account.

## 4. Build & Deploy
```bash
npm install
npm run typecheck
npm test
npm run build
```
Deploy the `dist/` directory. A hosting-provided HTTPS URL is sufficient initially; HTTPS is required for rear-camera barcode scanning and PWA installation.

## 5. PWA Installation on Android
1. Open Cornea OS in Chrome on the store Android phone or tablet.
2. Tap **Menu → Add to Home screen / Install app**.
3. Grant camera permission when prompted for barcode scanning.

## 6. Owner Backup Strategy
- Use **Settings → Export Business Backup (JSON)** weekly and store in an encrypted Google Drive / external disk.
- Export Product CSV and Invoice/Movement CSVs monthly for accounting review.
