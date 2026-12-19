# Cornea OS — Security Test Report

## Locally Verified Controls
- **No Plaintext Passwords:** Confirmed zero password fields persisted in `localStorage`, Dexie IndexedDB, or JSON backups.
- **CSV Formula Injection Protection:** Verified in `src/lib/__tests__/utils.test.ts` and `workflows.test.ts`.
- **Default-Deny Permissions & Super Admin Guard:** Verified in `src/lib/__tests__/permissions.test.ts`.
- **Live / Demo Isolation:** Verified separate storage keys & IndexedDB databases (`cornea_os_live_db` vs `cornea_os_demo_db`).
- **Private Login Screen:** Verified `/login` renders cleanly without public registration or fake local password auth.

## Pending Live Backend Verification (Supabase Required)
- Server-side PostgreSQL RLS enforcement (`0001`, `0002`, `0003`).
- Cross-organization tenant isolation against live JWTs.
- Concurrent checkout row-locking under simultaneous requests.
- Private Storage bucket signed URL enforcement (`prescriptions`, `receipts`, `products`).
- Suspended account session revocation & rate limiting.
