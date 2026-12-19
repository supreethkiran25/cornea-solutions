import React, { createContext, useContext, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import {
  DEFAULT_ROLE_TEMPLATES,
  PermissionKey,
  RoleDefinition,
  hasPermission,
} from './permissions';

interface AccessContextValue {
  activeRole: RoleDefinition;
  setActiveRole: (role: RoleDefinition) => void;
  can: (key: PermissionKey) => boolean;
}

const AccessContext = createContext<AccessContextValue | null>(null);

export function AccessProvider({ children }: { children: React.ReactNode }) {
  const [activeRole, setActiveRole] = useState<RoleDefinition>(DEFAULT_ROLE_TEMPLATES[0]);

  const can = (key: PermissionKey) => hasPermission(activeRole, key);

  return (
    <AccessContext.Provider value={{ activeRole, setActiveRole, can }}>
      {children}
    </AccessContext.Provider>
  );
}

export function useAccess() {
  const ctx = useContext(AccessContext);
  if (!ctx) throw new Error('useAccess must be used inside AccessProvider');
  return ctx;
}

export function AccessDenied({ permission }: { permission?: string }) {
  return (
    <div className="mx-auto max-w-md rounded-2xl border border-rose-200 bg-rose-50/70 p-8 text-center dark:border-rose-900/60 dark:bg-rose-950/30">
      <ShieldAlert className="mx-auto mb-3 h-8 w-8 text-rose-500" />
      <h2 className="text-base font-semibold text-slate-900 dark:text-white">
        Access Restricted
      </h2>
      <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
        Your active role does not have permission to view this section
        {permission ? ` (${permission})` : ''}.
      </p>
    </div>
  );
}

export function RequirePermission({
  permission,
  children,
}: {
  permission: PermissionKey;
  children: React.ReactNode;
}) {
  const { can } = useAccess();
  if (!can(permission)) return <AccessDenied permission={permission} />;
  return <>{children}</>;
}
