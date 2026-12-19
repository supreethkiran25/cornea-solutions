export type PermissionKey =
  | 'overview.view'
  | 'pos.view'
  | 'pos.create'
  | 'discounts.apply'
  | 'discounts.override'
  | 'refunds.process'
  | 'invoices.cancel'
  | 'inventory.view'
  | 'inventory.create'
  | 'inventory.edit'
  | 'stock.adjust'
  | 'costs.view'
  | 'margins.view'
  | 'barcodes.view'
  | 'barcodes.print'
  | 'orders.view'
  | 'orders.create'
  | 'orders.edit'
  | 'customers.view'
  | 'customers.create'
  | 'customers.export'
  | 'prescriptions.view'
  | 'prescriptions.edit'
  | 'repairs.view'
  | 'repairs.edit'
  | 'suppliers.view'
  | 'purchases.view'
  | 'purchases.receive'
  | 'expenses.view'
  | 'expenses.create'
  | 'reports.view'
  | 'closing.view'
  | 'closing.close'
  | 'closing.reopen'
  | 'settings.view'
  | 'settings.edit'
  | 'team.manage'
  | 'roles.manage'
  | 'backup.export'
  | 'backup.restore'
  | 'audit.view';

export interface PermissionDef {
  key: PermissionKey;
  label: string;
  group: string;
  sensitive?: boolean;
}

export const PERMISSION_REGISTRY: PermissionDef[] = [
  { key: 'overview.view', label: 'View Overview Dashboard', group: 'Workspace' },
  { key: 'pos.view', label: 'Open Point of Sale', group: 'Point of Sale' },
  { key: 'pos.create', label: 'Create Sales Invoices', group: 'Point of Sale' },
  { key: 'discounts.apply', label: 'Apply Discounts', group: 'Point of Sale' },
  { key: 'discounts.override', label: 'Override Discount Limits', group: 'Point of Sale', sensitive: true },
  { key: 'refunds.process', label: 'Process Returns & Refunds', group: 'Point of Sale', sensitive: true },
  { key: 'invoices.cancel', label: 'Cancel Invoices', group: 'Point of Sale', sensitive: true },
  { key: 'inventory.view', label: 'View Inventory', group: 'Inventory' },
  { key: 'inventory.create', label: 'Add Products', group: 'Inventory' },
  { key: 'inventory.edit', label: 'Edit Product Details', group: 'Inventory' },
  { key: 'stock.adjust', label: 'Adjust Stock Counts', group: 'Inventory', sensitive: true },
  { key: 'costs.view', label: 'View Purchase Costs', group: 'Financial Privacy', sensitive: true },
  { key: 'margins.view', label: 'View Profit Margins', group: 'Financial Privacy', sensitive: true },
  { key: 'barcodes.view', label: 'Open Barcode Studio', group: 'Barcode Studio' },
  { key: 'barcodes.print', label: 'Print & Export Barcode Labels', group: 'Barcode Studio' },
  { key: 'orders.view', label: 'View Optical Orders', group: 'Optical Orders' },
  { key: 'orders.create', label: 'Create Optical Orders', group: 'Optical Orders' },
  { key: 'orders.edit', label: 'Update Order Status & Deliver', group: 'Optical Orders' },
  { key: 'customers.view', label: 'View Customers', group: 'Customers' },
  { key: 'customers.create', label: 'Add & Edit Customers', group: 'Customers' },
  { key: 'customers.export', label: 'Export Customer Records', group: 'Customers', sensitive: true },
  { key: 'prescriptions.view', label: 'View Prescriptions', group: 'Prescriptions', sensitive: true },
  { key: 'prescriptions.edit', label: 'Record & Edit Prescriptions', group: 'Prescriptions', sensitive: true },
  { key: 'repairs.view', label: 'View Repairs & Warranty', group: 'Repairs & Warranty' },
  { key: 'repairs.edit', label: 'Manage Service Requests', group: 'Repairs & Warranty' },
  { key: 'suppliers.view', label: 'View Suppliers & Labs', group: 'Suppliers' },
  { key: 'purchases.view', label: 'View Purchases', group: 'Purchases' },
  { key: 'purchases.receive', label: 'Receive Purchase Stock', group: 'Purchases' },
  { key: 'expenses.view', label: 'View Expenses', group: 'Finance' },
  { key: 'expenses.create', label: 'Record Expenses', group: 'Finance' },
  { key: 'reports.view', label: 'View Financial Reports', group: 'Finance', sensitive: true },
  { key: 'closing.view', label: 'View Daily Closing', group: 'Daily Closing' },
  { key: 'closing.close', label: 'Close Business Day', group: 'Daily Closing' },
  { key: 'closing.reopen', label: 'Reopen Closed Business Day', group: 'Daily Closing', sensitive: true },
  { key: 'settings.view', label: 'View Settings', group: 'Administration' },
  { key: 'settings.edit', label: 'Modify Store Settings', group: 'Administration', sensitive: true },
  { key: 'team.manage', label: 'Manage Employees', group: 'Administration', sensitive: true },
  { key: 'roles.manage', label: 'Manage Roles & Permissions', group: 'Administration', sensitive: true },
  { key: 'backup.export', label: 'Export Backups', group: 'Backup & Recovery', sensitive: true },
  { key: 'backup.restore', label: 'Restore Backups', group: 'Backup & Recovery', sensitive: true },
  { key: 'audit.view', label: 'View Activity History', group: 'Administration', sensitive: true },
];

export interface RoleDefinition {
  id: string;
  name: string;
  description: string;
  isSystem?: boolean;
  isSuperAdmin?: boolean;
  maxDiscountPercent?: number;
  permissions: PermissionKey[];
}

export const ALL_PERMISSION_KEYS: PermissionKey[] = PERMISSION_REGISTRY.map((p) => p.key);

export const DEFAULT_ROLE_TEMPLATES: RoleDefinition[] = [
  {
    id: 'role_super_admin',
    name: 'Owner (Super Admin)',
    description: 'Protected full access to every store operation, setting, backup, and employee account.',
    isSystem: true,
    isSuperAdmin: true,
    maxDiscountPercent: 100,
    permissions: ALL_PERMISSION_KEYS,
  },
  {
    id: 'role_manager',
    name: 'Manager',
    description: 'Day-to-day store operations, orders, stock receiving, expenses, and reports.',
    isSystem: true,
    maxDiscountPercent: 20,
    permissions: ALL_PERMISSION_KEYS.filter(
      (k) => !['roles.manage', 'backup.restore', 'team.manage'].includes(k)
    ),
  },
  {
    id: 'role_cashier',
    name: 'Cashier',
    description: 'Billing, barcode scanning, customer lookup, and optical order creation.',
    isSystem: true,
    maxDiscountPercent: 10,
    permissions: [
      'overview.view',
      'pos.view',
      'pos.create',
      'discounts.apply',
      'inventory.view',
      'barcodes.view',
      'orders.view',
      'orders.create',
      'customers.view',
      'customers.create',
      'repairs.view',
    ],
  },
  {
    id: 'role_optometrist',
    name: 'Optometrist',
    description: 'Customer records, prescription management, and optical order preparation.',
    isSystem: true,
    maxDiscountPercent: 5,
    permissions: [
      'overview.view',
      'customers.view',
      'customers.create',
      'prescriptions.view',
      'prescriptions.edit',
      'orders.view',
      'orders.create',
      'orders.edit',
      'inventory.view',
    ],
  },
  {
    id: 'role_inventory',
    name: 'Inventory Staff',
    description: 'Product entry, stock receiving, adjustments, and barcode label printing.',
    isSystem: true,
    maxDiscountPercent: 0,
    permissions: [
      'overview.view',
      'inventory.view',
      'inventory.create',
      'inventory.edit',
      'stock.adjust',
      'barcodes.view',
      'barcodes.print',
      'suppliers.view',
      'purchases.view',
      'purchases.receive',
    ],
  },
  {
    id: 'role_accountant',
    name: 'Accountant',
    description: 'Financial reports, expenses, purchase costs, daily closing, and audit history.',
    isSystem: true,
    maxDiscountPercent: 0,
    permissions: [
      'overview.view',
      'costs.view',
      'margins.view',
      'expenses.view',
      'expenses.create',
      'reports.view',
      'closing.view',
      'audit.view',
      'backup.export',
    ],
  },
];

/**
 * Default-deny permission evaluator.
 */
export function hasPermission(role: RoleDefinition | undefined, key: PermissionKey): boolean {
  if (!role) return false;
  if (role.isSuperAdmin) return true;
  return role.permissions.includes(key);
}

/**
 * Prevents accidental deletion or demotion of the final protected Super Admin role.
 */
export function canDeleteRole(role: RoleDefinition, assignedEmployeeCount: number): { ok: boolean; reason?: string } {
  if (role.isSuperAdmin) {
    return { ok: false, reason: 'The protected Owner (Super Admin) role cannot be deleted.' };
  }
  if (assignedEmployeeCount > 0) {
    return { ok: false, reason: `Reassign ${assignedEmployeeCount} employee(s) before deleting this role.` };
  }
  return { ok: true };
}
