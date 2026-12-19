# Cornea OS — Supabase Activation Checklist

1. Create a dedicated Supabase project (PostgreSQL + Auth + Storage).
2. Disable public sign-ups in **Auth → Providers → Email**.
3. Copy `.env.example` to `.env` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
   - Never add `SUPABASE_SERVICE_ROLE_KEY` to `.env` or any `VITE_*` variable.
4. Apply migrations in order:
   - `supabase/migrations/0001_initial_schema.sql`
   - `supabase/migrations/0002_atomic_transactions_and_closing.sql`
   - `supabase/migrations/0003_dynamic_rbac.sql`
5. Create private Storage buckets: `prescriptions`, `receipts`, `products`.
6. Create the initial Owner (Super Admin) account in Supabase Auth, insert the matching `organizations`, `store_locations`, `app_roles` (`is_super_admin = true`), and `employee_profiles` row.
7. Enable TOTP MFA for the Owner account.
8. Deploy trusted Edge Functions using `SUPABASE_SERVICE_ROLE_KEY` for employee provisioning, password resets, and session revocation.
9. Run end-to-end verification of RLS, concurrent checkouts, and suspended account access denial.
