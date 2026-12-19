# Cornea OS — Security Remediation Report

## Completed in This Sprint
1. **Security Headers & SPA Routing (`vercel.json`):**
   - Added `X-Content-Type-Options: nosniff`
   - Added `X-Frame-Options: DENY`
   - Added `Referrer-Policy: strict-origin-when-cross-origin`
   - Added `Permissions-Policy: camera=(self), microphone=(), geolocation=()` (preserves rear-camera barcode scanning while disabling unused browser sensors)
   - Added SPA fallback rewrite `/(.*) -> /index.html` so direct URL reloads on `/login`, `/orders`, `/settings`, etc. resolve cleanly.
2. **Secret Hygiene:** Confirmed zero hardcoded `SERVICE_ROLE`, `sk-*`, or `AIza*` secrets in `src/` and `.env.example`.

## Remaining Advisories (Tracked Before Public Launch)
- `npm audit --omit=dev` flagged **5 advisories** requiring breaking major-version upgrades (`react-router-dom` v7, `zod` v4, `jspdf` latest/dompurify).
- Deferred from blind `--force` upgrade to preserve stability of the working release candidate. Schedule on a dedicated upgrade branch with full Playwright regression verification prior to live customer data.
- **Requires Supabase:** Live PostgreSQL RLS testing, MFA, login rate limiting, and Edge Function provisioning.
