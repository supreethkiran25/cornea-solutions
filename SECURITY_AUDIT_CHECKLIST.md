# Cornea OS — Security Audit Checklist

- [x] Zero plaintext passwords stored in `localStorage`, Dexie IndexedDB, or JSON backups.
- [x] Zero `SUPABASE_SERVICE_ROLE_KEY` references in frontend source or `.env.example`.
- [x] Default-deny permission evaluation in `src/lib/permissions.ts` (`hasPermission`).
- [x] Super Admin role deletion protection (`canDeleteRole`).
- [x] All 14 application routes wrapped in `<RequirePermission />`.
- [x] Purchase costs omitted from Inventory table and CSV export without `costs.view`.
- [x] Gross Profit hidden on Overview without `margins.view`.
- [x] Backup export/restore gated by `backup.export` / `backup.restore`.
- [x] CSV formula injection protection (`escapeCsvCell`).
- [x] Strict Live/Demo workspace isolation.
- [ ] Live PostgreSQL RLS verification against real JWTs (pending Supabase project).
- [ ] Rate limiting on `/login` and trusted Edge Function authorization (pending Supabase).
