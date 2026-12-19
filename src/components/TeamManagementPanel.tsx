import { useEffect, useState } from 'react';
import {
  Users,
  Shield,
  History,
  Plus,
  Copy,
  Trash2,
  UserX,
  UserCheck,
  AlertTriangle,
} from 'lucide-react';
import {
  DEFAULT_ROLE_TEMPLATES,
  PERMISSION_REGISTRY,
  PermissionKey,
  RoleDefinition,
  canDeleteRole,
} from '../lib/permissions';
import { WorkspaceMode } from '../lib/types';
import { useAccess } from '../lib/access';
import { genId } from '../lib/utils';
import { Badge, Button, Card, Input, Select } from './ui';

interface EmployeeRecord {
  id: string;
  fullName: string;
  username: string;
  employeeCode: string;
  phone: string;
  designation: string;
  roleId: string;
  status: 'active' | 'suspended';
  joinedDate: string;
}

interface ActivityEntry {
  id: string;
  action: string;
  detail: string;
  at: string;
}

interface RbacLocalState {
  roles: RoleDefinition[];
  employees: EmployeeRecord[];
  activity: ActivityEntry[];
}

function storageKey(mode: WorkspaceMode) {
  return `cornea_os_rbac_${mode}_v1`;
}

function loadRbac(mode: WorkspaceMode): RbacLocalState {
  try {
    const raw = localStorage.getItem(storageKey(mode));
    if (raw) return JSON.parse(raw) as RbacLocalState;
  } catch {
    // ignore
  }
  return {
    roles: DEFAULT_ROLE_TEMPLATES,
    employees: [],
    activity: [],
  };
}

const GROUPS = Array.from(new Set(PERMISSION_REGISTRY.map((p) => p.group)));

export function TeamManagementPanel({ mode }: { mode: WorkspaceMode }) {
  const { setActiveRole } = useAccess();
  const [tab, setTab] = useState<'members' | 'roles' | 'activity'>('members');
  const [data, setData] = useState<RbacLocalState>(() => loadRbac(mode));
  const [editingRoleId, setEditingRoleId] = useState<string>(DEFAULT_ROLE_TEMPLATES[1].id);
  const [newRoleName, setNewRoleName] = useState('');
  const [showAddEmp, setShowAddEmp] = useState(false);

  const [empName, setEmpName] = useState('');
  const [empUsername, setEmpUsername] = useState('');
  const [empPhone, setEmpPhone] = useState('');
  const [empDesignation, setEmpDesignation] = useState('Sales Executive');
  const [empRoleId, setEmpRoleId] = useState(DEFAULT_ROLE_TEMPLATES[2].id);

  useEffect(() => {
    setData(loadRbac(mode));
  }, [mode]);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey(mode), JSON.stringify(data));
    } catch {
      // ignore
    }
  }, [data, mode]);

  const logEvent = (action: string, detail: string) => {
    const entry: ActivityEntry = {
      id: genId('act'),
      action,
      detail,
      at: new Date().toISOString(),
    };
    setData((prev) => ({ ...prev, activity: [entry, ...prev.activity].slice(0, 100) }));
  };

  const handleAddEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!empName.trim() || !empUsername.trim()) return;
    const emp: EmployeeRecord = {
      id: genId('emp'),
      fullName: empName.trim(),
      username: empUsername.trim().toLowerCase(),
      employeeCode: `CS-EMP-${String(data.employees.length + 1).padStart(3, '0')}`,
      phone: empPhone.trim(),
      designation: empDesignation.trim(),
      roleId: empRoleId,
      status: 'active',
      joinedDate: new Date().toISOString().slice(0, 10),
    };
    setData((prev) => ({ ...prev, employees: [emp, ...prev.employees] }));
    logEvent('Employee Created', `${emp.fullName} (@${emp.username})`);
    setEmpName('');
    setEmpUsername('');
    setEmpPhone('');
    setShowAddEmp(false);
  };

  const toggleEmployeeStatus = (emp: EmployeeRecord) => {
    const nextStatus = emp.status === 'active' ? 'suspended' : 'active';
    setData((prev) => ({
      ...prev,
      employees: prev.employees.map((e) => (e.id === emp.id ? { ...e, status: nextStatus } : e)),
    }));
    logEvent(
      nextStatus === 'suspended' ? 'Account Suspended' : 'Account Reactivated',
      `${emp.fullName} (@${emp.username})`
    );
  };

  const handleCreateRole = () => {
    if (!newRoleName.trim()) return;
    const role: RoleDefinition = {
      id: genId('role'),
      name: newRoleName.trim(),
      description: 'Custom store role',
      permissions: ['overview.view'],
    };
    setData((prev) => ({ ...prev, roles: [...prev.roles, role] }));
    setEditingRoleId(role.id);
    setNewRoleName('');
    logEvent('Role Created', role.name);
  };

  const duplicateRole = (source: RoleDefinition) => {
    const copy: RoleDefinition = {
      id: genId('role'),
      name: `${source.name} (Copy)`,
      description: source.description,
      maxDiscountPercent: source.maxDiscountPercent,
      permissions: [...source.permissions],
    };
    setData((prev) => ({ ...prev, roles: [...prev.roles, copy] }));
    setEditingRoleId(copy.id);
    logEvent('Role Duplicated', `${source.name} → ${copy.name}`);
  };

  const deleteRole = (role: RoleDefinition) => {
    const assignedCount = data.employees.filter((e) => e.roleId === role.id).length;
    const check = canDeleteRole(role, assignedCount);
    if (!check.ok) {
      alert(check.reason);
      return;
    }
    setData((prev) => ({ ...prev, roles: prev.roles.filter((r) => r.id !== role.id) }));
    setEditingRoleId(DEFAULT_ROLE_TEMPLATES[0].id);
    logEvent('Role Deleted', role.name);
  };

  const togglePermission = (roleId: string, key: PermissionKey) => {
    setData((prev) => ({
      ...prev,
      roles: prev.roles.map((r) => {
        if (r.id !== roleId || r.isSuperAdmin) return r;
        const exists = r.permissions.includes(key);
        return {
          ...r,
          permissions: exists
            ? r.permissions.filter((p) => p !== key)
            : [...r.permissions, key],
        };
      }),
    }));
  };

  const editingRole = data.roles.find((r) => r.id === editingRoleId) ?? data.roles[0];

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
        <div className="flex items-start gap-2">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <strong>Local Mode Notice:</strong> Passwords are never stored in browser storage. Real employee authentication and password provisioning activate when Supabase Auth is connected.
          </div>
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-0.5 text-xs dark:border-slate-700 dark:bg-slate-800">
        {[
          { id: 'members', label: 'Team Members', icon: Users },
          { id: 'roles', label: 'Roles & Permissions', icon: Shield },
          { id: 'activity', label: 'Activity History', icon: History },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id as 'members' | 'roles' | 'activity')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium transition-colors ${
              tab === id
                ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white'
                : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </button>
        ))}
      </div>

      {tab === 'members' && (
        <Card className="p-4">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold">Team Members</h3>
              <p className="text-xs text-slate-500">{data.employees.length} employee profile(s)</p>
            </div>
            <Button type="button" size="sm" onClick={() => setShowAddEmp((v) => !v)}>
              <Plus className="h-4 w-4" /> Create Employee
            </Button>
          </div>

          {showAddEmp && (
            <div className="mb-4 grid gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:grid-cols-2 dark:border-slate-700 dark:bg-slate-800/50">
              <Input label="Full Name *" value={empName} onChange={(e) => setEmpName(e.target.value)} />
              <Input label="Username *" value={empUsername} onChange={(e) => setEmpUsername(e.target.value)} placeholder="e.g. anil_sales" />
              <Input label="Phone" value={empPhone} onChange={(e) => setEmpPhone(e.target.value)} />
              <Input label="Designation" value={empDesignation} onChange={(e) => setEmpDesignation(e.target.value)} />
              <Select label="Assigned Role" value={empRoleId} onChange={(e) => setEmpRoleId(e.target.value)}>
                {data.roles.map((r) => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </Select>
              <div className="flex items-end">
                <Button type="button" size="sm" className="w-full" onClick={handleAddEmployee}>
                  Save Employee Profile
                </Button>
              </div>
            </div>
          )}

          {data.employees.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-500">
              No employee profiles created yet. Click <strong>Create Employee</strong> to add staff.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {data.employees.map((emp) => {
                const roleName = data.roles.find((r) => r.id === emp.roleId)?.name ?? 'Unassigned';
                return (
                  <div key={emp.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs">
                    <div>
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {emp.fullName} <span className="font-normal text-slate-400">@{emp.username}</span>
                      </div>
                      <div className="text-slate-500">
                        {emp.employeeCode} · {emp.designation} · {roleName}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge tone={emp.status === 'active' ? 'green' : 'rose'}>{emp.status}</Badge>
                      {mode === 'demo' && emp.status === 'active' && (
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            const targetRole = data.roles.find((r) => r.id === emp.roleId);
                            if (targetRole) setActiveRole(targetRole);
                          }}
                        >
                          Preview
                        </Button>
                      )}
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleEmployeeStatus(emp)}
                      >
                        {emp.status === 'active' ? (
                          <><UserX className="h-3.5 w-3.5" /> Suspend</>
                        ) : (
                          <><UserCheck className="h-3.5 w-3.5" /> Reactivate</>
                        )}
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      )}

      {tab === 'roles' && (
        <div className="grid gap-4 lg:grid-cols-[230px_1fr]">
          <Card className="h-fit space-y-2 p-3">
            <div className="flex gap-1.5">
              <input
                value={newRoleName}
                onChange={(e) => setNewRoleName(e.target.value)}
                placeholder="New role name..."
                className="h-8 min-w-0 flex-1 rounded-lg border border-slate-200 px-2 text-xs dark:border-slate-700 dark:bg-slate-950"
              />
              <Button type="button" size="sm" onClick={handleCreateRole}>
                <Plus className="h-3.5 w-3.5" />
              </Button>
            </div>
            <div className="space-y-1">
              {data.roles.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setEditingRoleId(r.id)}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs font-medium ${
                    editingRole?.id === r.id
                      ? 'bg-optical-50 text-optical-600 dark:bg-optical-500/15 dark:text-blue-300'
                      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  <span className="truncate">{r.name}</span>
                  <span className="text-[10px] text-slate-400">{r.permissions.length}</span>
                </button>
              ))}
            </div>
          </Card>

          {editingRole && (
            <Card className="p-4">
              <div className="mb-3 flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold">{editingRole.name}</h3>
                    {editingRole.isSuperAdmin && <Badge tone="blue">Protected</Badge>}
                  </div>
                  <p className="text-xs text-slate-500">{editingRole.description}</p>
                </div>
                <div className="flex gap-1.5">
                  <Button type="button" variant="secondary" size="sm" onClick={() => duplicateRole(editingRole)}>
                    <Copy className="h-3.5 w-3.5" /> Duplicate
                  </Button>
                  {!editingRole.isSuperAdmin && (
                    <Button type="button" variant="ghost" size="sm" onClick={() => deleteRole(editingRole)}>
                      <Trash2 className="h-3.5 w-3.5 text-rose-500" />
                    </Button>
                  )}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {GROUPS.map((group) => {
                  const perms = PERMISSION_REGISTRY.filter((p) => p.group === group);
                  return (
                    <div key={group} className="rounded-xl border border-slate-100 p-3 dark:border-slate-800">
                      <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        {group}
                      </div>
                      <div className="space-y-1.5">
                        {perms.map((p) => {
                          const checked =
                            editingRole.isSuperAdmin || editingRole.permissions.includes(p.key);
                          return (
                            <label
                              key={p.key}
                              className="flex cursor-pointer items-center gap-2 text-xs text-slate-700 dark:text-slate-300"
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                disabled={editingRole.isSuperAdmin}
                                onChange={() => togglePermission(editingRole.id, p.key)}
                              />
                              <span className={p.sensitive ? 'font-medium' : ''}>{p.label}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          )}
        </div>
      )}

      {tab === 'activity' && (
        <Card className="p-4">
          <h3 className="mb-2 text-sm font-semibold">Activity History (Local Log)</h3>
          {data.activity.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-500">
              No team or permission changes recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {data.activity.map((a) => (
                <div key={a.id} className="flex items-center justify-between py-2 text-xs">
                  <div>
                    <span className="font-semibold text-slate-900 dark:text-white">{a.action}</span>
                    <span className="ml-2 text-slate-500">{a.detail}</span>
                  </div>
                  <span className="text-[11px] text-slate-400">
                    {new Date(a.at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
