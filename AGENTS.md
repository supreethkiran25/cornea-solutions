# AGENTS.md — Cornea OS Engineering Conventions

- **TypeScript Strict Mode:** Keep `strict: true` with zero `any` leaks in domain models.
- **No Fake Metrics:** Dashboard KPIs must always be derived from actual stored records.
- **Currency:** Format INR (`₹`) cleanly with `formatINR()`; avoid floating-point accumulation bugs by rounding to 2 decimals at each line item.
- **Stock Integrity:** Never mutate stock quantity without writing an `InventoryMovement` entry. Never allow negative stock.
- **CSV Safety:** Always use `escapeCsvCell()` when generating downloadable CSVs.
- **Barcode:** Internal SKUs follow `CS-FRM-000001`, `CS-SUN-000001`, `CS-LNS-000001`, `CS-CLN-000001`, `CS-RGL-000001`, `CS-ACC-000001`.
- **Verification:** Run `npm run typecheck`, `npm test`, and `npm run build` after major changes.
