# Cornea OS — Release Readiness (`v1.0.0-local-rc1`)

**Status:** Feature-frozen local release candidate ready for controlled Supabase backend activation.

## Verified Locally
- `npm run typecheck`: **PASS** (0 strict TypeScript errors)
- `npm test`: **PASS** (5 test files, 22 tests; 5,000-product benchmark ~6ms gen / ~0.37ms lookup)
- `npm run build`: **PASS** (29 code-split chunks)
- `npx playwright test`: **PASS** (5 / 5 E2E tests across Overview, Inventory, Barcode Studio, POS, Customers, Expenses, Daily Closing, Login, Team Management, and 390px mobile)
- Official Cornea Solutions branding & English-only UI verified
- Custom SVG dropdown chevrons applied globally in light & dark mode
- Live & Demo workspaces isolated in separate Dexie IndexedDB databases

## Pending Before Production Customer Data
- Connect live Supabase project (see `SUPABASE_ACTIVATION_CHECKLIST.md`)
- Verify barcode camera scanning & thermal/A4 label printing on actual store devices
- Enter official store phone number and CA-verified GSTIN in **Settings**
