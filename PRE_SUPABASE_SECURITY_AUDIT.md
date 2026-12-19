# Cornea OS — Pre-Supabase Security Audit

**Audit Date:** 2026-12-19  
**Scope:** Static source code audit, secret scan, production dependency audit, and SQL migration review (`0001–0003`).

---

## Summary Matrix

| Area | Status | Evidence / Notes |
|---|---|---|
| Hardcoded Secrets & Service-Role Keys | **PASS** | `grep` across `src/` and `.env.example` returned **0 matches** for `SERVICE_ROLE`, `sk-*`, or `AIza*`. |
| CSV Formula Injection Protection | **PASS** | `escapeCsvCell()` prefixes `=`, `+`, `-`, `@`, `\t`, `\r` with `'`. Covered by Vitest. |
| Default-Deny Permission Evaluation | **PASS** | `hasPermission()` in `src/lib/permissions.ts` returns `false` for missing roles/keys. |
| Super Admin Role Protection | **PASS** | `canDeleteRole()` prevents deleting Owner (Super Admin) or roles assigned to employees. |
| Route & Navigation Guards | **PASS (Client UI)** | All 14 routes wrapped in `<RequirePermission />`; sidebar filtered by `can()`. |
| Live / Demo Workspace Isolation | **PASS** | Separate Dexie IndexedDB databases (`cornea_os_live_db` / `cornea_os_demo_db`) and separate `localStorage` keys. |
| Production Dependency Vulnerabilities | **PARTIAL** | `npm audit --omit=dev` reported **5 advisories** (1 moderate, 3 high, 1 critical): `jspdf`/`dompurify`, `react-router-dom` v6→v7 (breaking), `zod` v3→v4 (breaking). Plan major-version upgrades before public launch. |
| Local Plaintext Password Storage | **PASS** | Zero real passwords persisted in IndexedDB, `localStorage`, or JSON backups. Demo test password `123456` applies only in isolated Demo Mode. |
| SQL Migrations & Atomic RPCs | **REQUIRES SUPABASE** | `0001`, `0002`, `0003` statically prepared with RLS and `for update` row locks; must be tested against a live PostgreSQL instance with real JWTs. |
| Server-Side Auth, MFA & Rate Limiting | **REQUIRES SUPABASE** | Pending Supabase project connection and Edge Functions for employee provisioning & session revocation. |
| Security Headers & CSP | **PARTIAL** | Configure HTTP headers (`Content-Security-Policy`, `X-Frame-Options`, `Referrer-Policy`) in Vercel/hosting config prior to live customer data. |

---

## Remaining Recommendations Before Live Customer Data
1. Schedule breaking dependency upgrades (`react-router-dom` v7, `zod` v4, `jspdf` latest) on a dedicated branch with full regression testing.
2. Add a `vercel.json` header policy (`X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`).
3. Connect Supabase Auth, run migrations `0001–0003`, enable TOTP MFA for Ravichandra's Owner account, and verify RLS policies with restricted JWTs.
