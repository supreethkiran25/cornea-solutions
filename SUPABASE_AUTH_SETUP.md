# Cornea OS — Supabase Auth Setup Guide

1. Create a Supabase project and enable **Email / Password** sign-in (disable public signups in Auth settings).
2. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to `.env` (never add `SUPABASE_SERVICE_ROLE_KEY` to frontend env vars).
3. Run migrations in order:
   - `supabase/migrations/0001_initial_schema.sql`
   - `supabase/migrations/0002_atomic_transactions_and_closing.sql`
   - `supabase/migrations/0003_dynamic_rbac.sql`
4. Create private storage buckets: `prescriptions`, `receipts`, `products`.
5. Deploy a trusted server-side Edge Function using `SUPABASE_SERVICE_ROLE_KEY` for admin employee account provisioning, password resets, and session revocation.
6. Enable TOTP MFA for the Owner (Super Admin) account.
