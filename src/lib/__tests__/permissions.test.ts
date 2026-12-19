import { describe, it, expect } from 'vitest';
import {
  DEFAULT_ROLE_TEMPLATES,
  canDeleteRole,
  hasPermission,
} from '../permissions';

describe('Dynamic RBAC Permission Registry', () => {
  const owner = DEFAULT_ROLE_TEMPLATES.find((r) => r.id === 'role_super_admin')!;
  const cashier = DEFAULT_ROLE_TEMPLATES.find((r) => r.id === 'role_cashier')!;
  const optometrist = DEFAULT_ROLE_TEMPLATES.find((r) => r.id === 'role_optometrist')!;

  it('grants Super Admin full access and defaults to deny for missing role', () => {
    expect(hasPermission(owner, 'backup.restore')).toBe(true);
    expect(hasPermission(owner, 'roles.manage')).toBe(true);
    expect(hasPermission(undefined, 'pos.view')).toBe(false);
  });

  it('restricts sensitive financial permissions for Cashier and Optometrist', () => {
    expect(hasPermission(cashier, 'pos.create')).toBe(true);
    expect(hasPermission(cashier, 'costs.view')).toBe(false);
    expect(hasPermission(cashier, 'backup.restore')).toBe(false);
    expect(hasPermission(optometrist, 'prescriptions.edit')).toBe(true);
    expect(hasPermission(optometrist, 'closing.reopen')).toBe(false);
  });

  it('prevents deleting Super Admin role or roles with assigned employees', () => {
    expect(canDeleteRole(owner, 0).ok).toBe(false);
    expect(canDeleteRole(cashier, 2).ok).toBe(false);
    expect(canDeleteRole(cashier, 0).ok).toBe(true);
  });
});
