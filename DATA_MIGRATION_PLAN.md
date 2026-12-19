# Cornea OS — Local-to-Supabase Data Migration Plan

1. **Export Local Snapshot:** Open **Settings → Backup & Recovery → Export Full Backup** to download `cornea-os-backup-live-YYYY-MM-DD.json`.
2. **Verify Checksum & Record Counts:** Confirm `products`, `customers`, `prescriptions`, `sales`, `orders`, `expenses`, and `suppliers` counts match the store.
3. **Never Import Demo Data:** Ensure only the `live` backup is imported into production PostgreSQL.
4. **Idempotent Import:** Use original `sku`, `barcode`, `invoiceNumber`, and `orderNumber` unique keys to prevent duplicates on retry.
5. **Post-Import Verification:** Compare Inventory purchase value, customer outstanding balances, and total sales between the local snapshot and live Supabase queries.
6. **Rollback Strategy:** Retain the exported JSON backup and take a Supabase database snapshot before running bulk imports.
