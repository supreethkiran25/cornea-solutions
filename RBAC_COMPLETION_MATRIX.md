# Cornea OS — RBAC Completion Matrix

| Requirement | Status | Source / Notes |
|---|---|---|
| Centralized 41-permission registry | **Implemented & Tested** | `src/lib/permissions.ts` (`hasPermission`, `canDeleteRole`) |
| 6 starting role templates | **Implemented & Tested** | Owner (Super Admin), Manager, Cashier, Optometrist, Inventory Staff, Accountant |
| Custom role creation, duplication & deletion | **Implemented & Tested** | `src/components/TeamManagementPanel.tsx` |
| Super Admin deletion protection | **Implemented & Tested** | `canDeleteRole()` prevents deleting Owner role or assigned roles |
| Employee profile creation, suspend & reactivate | **Implemented & Tested** | `src/components/TeamManagementPanel.tsx` (isolated per Live/Demo mode) |
| Zero plaintext passwords in browser storage | **Verified** | Enforced; password provisioning disabled until Supabase Auth |
| Private Login screen (`/login`) | **Implemented & Tested** | `src/pages/LoginPage.tsx` (no public signup, password visibility toggle) |
| Local Activity History log | **Implemented & Tested** | Tracks employee & role mutations in `TeamManagementPanel.tsx` |
| Dynamic RBAC PostgreSQL schema & RLS | **Prepared, unverified** | `supabase/migrations/0003_dynamic_rbac.sql` (pending live Supabase project) |
| Admin Edge Function (password reset/session revoke) | **Pending Supabase** | Requires `SUPABASE_SERVICE_ROLE_KEY` on trusted backend |
