# Cornea OS — Authentication Architecture

## Production Design (Supabase Auth — Pending Credentials)
- **Identity Provider:** Supabase Auth (email/password + optional TOTP MFA for Owner/Super Admin).
- **No Public Registration:** Only an authenticated administrator with `team.manage` may provision employee accounts via a trusted server-side Edge Function using the service-role key (never exposed to `VITE_*`).
- **Password Security:** Zero plaintext passwords are ever stored in IndexedDB, `localStorage`, PostgreSQL domain tables, audit logs, or JSON backups.
- **First-Login Reset:** Newly created employee profiles set `must_change_password = true`.
- **Username Login:** Resolved through a secure server-side RPC without exposing the employee directory publicly.
- **Local Mode Guard:** While Supabase is unconfigured, Cornea OS runs in single-user Local Mode and clearly distinguishes Demo role previews from real server-enforced authentication.
