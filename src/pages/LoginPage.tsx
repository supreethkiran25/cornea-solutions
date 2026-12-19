import { useMemo, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, Lock, AlertCircle } from 'lucide-react';
import { isSupabaseConfigured } from '../lib/supabase';
import { DEFAULT_ROLE_TEMPLATES, RoleDefinition } from '../lib/permissions';
import { useStore } from '../lib/store';
import { useAuth } from '../lib/auth';
import { useAccess } from '../lib/access';
import { Button, Card, Input, Select } from '../components/ui';

interface StoredEmployee {
  id: string;
  fullName: string;
  roleId: string;
  status: 'active' | 'suspended';
}

interface AccountOption {
  id: string;
  name: string;
  roleId: string;
  roleName: string;
  isSuperAdmin?: boolean;
}

export function LoginPage() {
  const { state, mode, setMode } = useStore();
  const { signInLocalDemo } = useAuth();
  const { setActiveRole } = useAccess();
  const navigate = useNavigate();

  const accounts = useMemo<AccountOption[]>(() => {
    const ownerOption: AccountOption = {
      id: 'owner_ravichandra',
      name: 'Ravichandra',
      roleId: 'role_super_admin',
      roleName: 'Super Admin',
      isSuperAdmin: true,
    };
    try {
      const raw = localStorage.getItem(`cornea_os_rbac_${mode}_v1`);
      const parsed = raw
        ? (JSON.parse(raw) as {
            roles?: RoleDefinition[];
            employees?: StoredEmployee[];
          })
        : {};
      const roles = parsed.roles ?? DEFAULT_ROLE_TEMPLATES;
      const activeEmployees = (parsed.employees ?? []).filter(
        (e) => e.status === 'active'
      );
      const employeeOptions: AccountOption[] = activeEmployees.map((emp) => ({
        id: emp.id,
        name: emp.fullName,
        roleId: emp.roleId,
        roleName: roles.find((r) => r.id === emp.roleId)?.name ?? 'Staff',
      }));
      // Include every saved non-super-admin role so staff can always see/select their role
      const roleOptions: AccountOption[] = roles
        .filter((r) => !r.isSuperAdmin)
        .map((r) => ({
          id: `role_${r.id}`,
          name: r.name,
          roleId: r.id,
          roleName: 'Role',
        }));
      return [ownerOption, ...employeeOptions, ...roleOptions];
    } catch {
      return [
        ownerOption,
        ...DEFAULT_ROLE_TEMPLATES.filter((r) => !r.isSuperAdmin).map((r) => ({
          id: `role_${r.id}`,
          name: r.name,
          roleId: r.id,
          roleName: 'Role',
        })),
      ];
    }
  }, [mode]);

  const [selectedAccountId, setSelectedAccountId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const account = accounts.find((a) => a.id === selectedAccountId);
    if (!account) {
      setError('Please select a valid account.');
      return;
    }

    // Isolated Local / Demo sign-in when Supabase Auth is not yet configured
    if (!isSupabaseConfigured && password === '123456') {
      if (mode !== 'demo') setMode('demo');
      try {
        const raw = localStorage.getItem('cornea_os_rbac_demo_v1');
        const parsed = raw
          ? (JSON.parse(raw) as { roles?: RoleDefinition[] })
          : undefined;
        const roles = parsed?.roles ?? DEFAULT_ROLE_TEMPLATES;
        const matchedRole =
          roles.find((r) => r.id === account.roleId) ?? DEFAULT_ROLE_TEMPLATES[0];
        setActiveRole(matchedRole);
        signInLocalDemo({
          accountId: account.id,
          displayName: account.name,
          roleId: matchedRole.id,
          roleName: matchedRole.name,
          isDemo: true,
        });
      } catch {
        setActiveRole(DEFAULT_ROLE_TEMPLATES[0]);
      }
      navigate('/');
      return;
    }

    if (!isSupabaseConfigured) {
      setError('Incorrect password. While Supabase Auth is not connected, use 123456 to enter Demo mode.');
      return;
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-12 dark:bg-slate-950">
      <Card className="w-full max-w-sm p-6">
        <div className="mb-6 flex flex-col items-center text-center">
          <img
            src="/cornea-logo.png"
            alt="Cornea Solutions"
            className="mb-3 h-14 w-auto object-contain"
          />
          <h1 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
            Cornea Solutions
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Select your account to sign in
          </p>
        </div>

        {!isSupabaseConfigured && (
          <div className="mb-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              {mode === 'demo'
                ? 'Demo Mode: Isolated fictional testing only.'
                : 'Local Mode: Live sign-in activates once Supabase Auth is connected.'}
            </span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <Select
            label="Account"
            required
            value={selectedAccountId}
            onChange={(e) => {
              setSelectedAccountId(e.target.value);
              setError('');
            }}
          >
            <option value="">Select account...</option>
            {accounts.map((acc) => (
              <option key={acc.id} value={acc.id}>
                {acc.name} — {acc.roleName}
              </option>
            ))}
          </Select>

          <div className="space-y-1">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Password
            </span>
            <div className="relative">
              <Input
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-lg bg-rose-50 p-2.5 text-xs text-rose-700 dark:bg-rose-950/40 dark:text-rose-200">
              {error}
            </div>
          )}

          <Button type="submit" className="mt-1 w-full">
            <Lock className="h-4 w-4" /> Sign In
          </Button>
        </form>

        <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-center text-xs text-slate-500 dark:border-slate-800">
          <div>
            Need access or a password reset?{' '}
            {state.settings.phone ? (
              <a
                href={`tel:${state.settings.phone}`}
                className="font-medium text-optical-500 hover:underline"
              >
                Contact Ravichandra
              </a>
            ) : (
              <span>Contact Ravichandra (Super Admin)</span>
            )}
          </div>
          <div>
            <Link to="/change-password" className="font-medium text-optical-500 hover:underline">
              Update Password
            </Link>
          </div>
        </div>
      </Card>
    </div>
  );
}
