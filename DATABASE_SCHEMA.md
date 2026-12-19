# Cornea OS — Database Schema

The full PostgreSQL migration lives in [`supabase/migrations/0001_initial_schema.sql`](supabase/migrations/0001_initial_schema.sql).

## Design Principles
- **Multi-tenant ready:** Every business table includes `organization_id` and `store_id` for future branch expansion.
- **Exact currency:** Monetary values use `numeric(12,2)` (or integer minor units in API payloads) to prevent floating-point drift.
- **Immutable auditability:** Stock levels are never silently overwritten; every change creates an `inventory_movements` row with `previous_qty`, `change_qty`, `new_qty`, `reason`, and `created_by`.
- **Snapshot integrity:** Completed optical orders preserve a snapshot of the attached `prescriptions` record.
- **Row Level Security:** Enabled on all tables with helper functions `auth_org_id()` and `auth_role()`.

## Entity Groups
1. **Tenancy & Access:** `organizations`, `store_locations`, `user_profiles`, `roles`, `permissions`, `audit_logs`, `store_settings`
2. **Catalogue & Barcodes:** `product_categories`, `products`, `product_variants`, `product_barcodes`, `contact_lens_batches`
3. **Inventory:** `inventory_levels`, `inventory_movements`, `inventory_reservations`
4. **CRM & Clinical Records:** `customers`, `customer_consents`, `prescriptions`, `prescription_attachments`
5. **Sales & Finance:** `sales`, `sale_items`, `invoices`, `payments`, `returns`, `credit_notes`, `expenses`
6. **Optical Orders & After-Sales:** `optical_orders`, `optical_order_items`, `order_status_history`, `service_requests`, `warranties`
7. **Supply Chain:** `suppliers`, `optical_laboratories`, `purchase_orders`, `purchase_order_items`, `goods_receipts`
8. **Operations:** `notifications`

## Key Transactional RPCs
- `commit_sale(...)` — Validates stock, prevents negative inventory, inserts sale/items/invoice/payment, and appends `inventory_movements`.
- `adjust_stock(...)` — Atomically records previous/new quantity and logs movement with reason.
- `transition_optical_order(...)` — Validates status transitions, appends `order_status_history`, and manages frame reservations.
