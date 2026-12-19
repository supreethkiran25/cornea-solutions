# Cornea OS — Dynamic RBAC Permission Matrix

The centralized registry lives in [`src/lib/permissions.ts`](src/lib/permissions.ts) and the PostgreSQL schema in [`supabase/migrations/0003_dynamic_rbac.sql`](supabase/migrations/0003_dynamic_rbac.sql).

- **Evaluation Model:** Default-deny (`hasPermission()` returns `false` unless explicitly granted or `isSuperAdmin`).
- **Super Admin Protection:** `canDeleteRole()` prevents deleting the Owner (Super Admin) role or any role currently assigned to active employees.
- **Starting Templates:** Owner (Super Admin), Manager, Cashier, Optometrist, Inventory Staff, Accountant — all editable/duplicable as custom database-driven roles when Supabase is activated.
