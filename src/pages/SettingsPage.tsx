import { useState } from 'react';
import {
  Building2,
  ReceiptText,
  Barcode,
  ShieldCheck,
  DatabaseBackup,
  HardDrive,
  Download,
  Upload,
  RotateCcw,
  Search,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { useStore } from '../lib/store';
import { isSupabaseConfigured } from '../lib/supabase';
import { UserRole } from '../lib/types';
import { downloadTextFile } from '../lib/utils';
import { Button, Card, Input, PageHeader, Select } from '../components/ui';

type SettingsSection =
  | 'profile'
  | 'billing'
  | 'barcodes'
  | 'team'
  | 'backup'
  | 'storage';

const SECTIONS: { id: SettingsSection; label: string; desc: string; icon: typeof Building2 }[] = [
  { id: 'profile', label: 'Business Profile', desc: 'Store details, contact & logo', icon: Building2 },
  { id: 'billing', label: 'Billing & Taxation', desc: 'Prefixes, tax rate & GSTIN', icon: ReceiptText },
  { id: 'barcodes', label: 'Barcode Preferences', desc: 'Default label format & tags', icon: Barcode },
  { id: 'team', label: 'Team & Permissions', desc: 'Roles & access model', icon: ShieldCheck },
  { id: 'backup', label: 'Backup & Recovery', desc: 'Export & restore store data', icon: DatabaseBackup },
  { id: 'storage', label: 'Storage & Sync', desc: 'Local device storage status', icon: HardDrive },
];

export function SettingsPage() {
  const {
    state,
    updateSettings,
    role,
    setRole,
    mode,
    resetDemoWorkspace,
    exportBackupJson,
    importBackupJson,
  } = useStore();

  const [active, setActive] = useState<SettingsSection>('profile');
  const [search, setSearch] = useState('');
  const [savedMsg, setSavedMsg] = useState('');
  const [restoreMsg, setRestoreMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const [phone, setPhone] = useState(state.settings.phone);
  const [email, setEmail] = useState(state.settings.email);
  const [address, setAddress] = useState(state.settings.address);
  const [gstin, setGstin] = useState(state.settings.gstin);
  const [invoicePrefix, setInvoicePrefix] = useState(state.settings.invoicePrefix);
  const [orderPrefix, setOrderPrefix] = useState(state.settings.orderPrefix);
  const [taxEnabled, setTaxEnabled] = useState(state.settings.taxEnabled);
  const [defaultTaxRate, setDefaultTaxRate] = useState(String(state.settings.defaultTaxRate));
  const [barcodeLabelSize, setBarcodeLabelSize] = useState(state.settings.barcodeLabelSize);

  const filteredSections = SECTIONS.filter(
    (s) =>
      !search.trim() ||
      s.label.toLowerCase().includes(search.toLowerCase()) ||
      s.desc.toLowerCase().includes(search.toLowerCase())
  );

  const saveAll = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      phone,
      email,
      address,
      gstin: gstin.trim().toUpperCase(),
      invoicePrefix: invoicePrefix.trim() || 'CS-INV-',
      orderPrefix: orderPrefix.trim() || 'CS-ORD-',
      taxEnabled,
      defaultTaxRate: Math.max(0, Math.min(28, Number(defaultTaxRate) || 0)),
      barcodeLabelSize,
      onboardingCompleted: true,
    });
    setSavedMsg('Changes saved.');
    setTimeout(() => setSavedMsg(''), 2500);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    file.text().then((raw) => {
      const res = importBackupJson(raw);
      setRestoreMsg({
        ok: res.ok,
        text: res.ok
          ? 'Backup restored successfully.'
          : res.error || 'Could not restore backup file.',
      });
    });
  };

  const totalRecords =
    state.products.length +
    state.customers.length +
    state.prescriptions.length +
    state.sales.length +
    state.orders.length +
    state.expenses.length;

  return (
    <div>
      <PageHeader
        title="Settings"
        subtitle="Business Control Centre for Cornea Solutions"
        action={
          savedMsg ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" /> {savedMsg}
            </span>
          ) : undefined
        }
      />

      <div className="grid gap-4 lg:grid-cols-[240px_1fr]">
        {/* Category Rail */}
        <Card className="h-fit p-3">
          <div className="relative mb-2.5">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search settings..."
              className="h-8 w-full rounded-lg border border-slate-200 bg-slate-50 pl-8 pr-2.5 text-xs focus:border-optical-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <nav className="flex gap-1 overflow-x-auto lg:flex-col">
            {filteredSections.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActive(id)}
                className={`flex shrink-0 items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium transition-colors ${
                  active === id
                    ? 'bg-optical-50 text-optical-600 dark:bg-optical-500/15 dark:text-blue-300'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{label}</span>
              </button>
            ))}
          </nav>
        </Card>

        {/* Active Section */}
        <form onSubmit={saveAll}>
          {active === 'profile' && (
            <Card className="space-y-4 p-5">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
                <img
                  src="/cornea-logo.png"
                  alt="Cornea Solutions"
                  className="h-12 w-auto object-contain"
                />
                <div>
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {state.settings.businessName}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Owner: {state.settings.ownerName} · {state.settings.plusCode}
                  </p>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Input
                  label="Store Phone Number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Enter official store phone"
                />
                <Input
                  label="Store Email (optional)"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="store@example.com"
                />
              </div>
              <Input
                label="Store Address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
              <Button type="submit" size="sm">Save Business Profile</Button>
            </Card>
          )}

          {active === 'billing' && (
            <Card className="space-y-4 p-5">
              <div>
                <h2 className="text-sm font-semibold">Billing & Taxation</h2>
                <p className="text-xs text-slate-500">
                  Changes apply to future invoices only. Previously issued invoices are preserved.
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Input
                  label="Invoice Prefix"
                  value={invoicePrefix}
                  onChange={(e) => setInvoicePrefix(e.target.value)}
                />
                <Input
                  label="Optical Order Prefix"
                  value={orderPrefix}
                  onChange={(e) => setOrderPrefix(e.target.value)}
                />
              </div>
              <Input
                label="GSTIN (verify with accountant before live tax invoicing)"
                value={gstin}
                onChange={(e) => setGstin(e.target.value)}
                placeholder="Optional until registered"
              />
              <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={taxEnabled}
                  onChange={(e) => setTaxEnabled(e.target.checked)}
                />
                Enable tax calculation on Point of Sale bills
              </label>
              {taxEnabled && (
                <Input
                  label="Default Tax Rate (%)"
                  type="number"
                  min="0"
                  max="28"
                  value={defaultTaxRate}
                  onChange={(e) => setDefaultTaxRate(e.target.value)}
                />
              )}
              <Button type="submit" size="sm">Save Billing Settings</Button>
            </Card>
          )}

          {active === 'barcodes' && (
            <Card className="space-y-4 p-5">
              <div>
                <h2 className="text-sm font-semibold">Barcode Preferences</h2>
                <p className="text-xs text-slate-500">
                  Internal SKUs follow Code 128 (`CS-FRM-XXXXXX`). Changing preferences never alters existing product barcodes.
                </p>
              </div>
              <Select
                label="Default Label Format"
                value={barcodeLabelSize}
                onChange={(e) =>
                  setBarcodeLabelSize(e.target.value as '50x25' | '40x20' | 'A4-sheet')
                }
              >
                <option value="50x25">50 × 25 mm Thermal Sticker</option>
                <option value="40x20">40 × 20 mm Frame Hanging Tag</option>
                <option value="A4-sheet">A4 Adhesive Label Sheet (3 Columns)</option>
              </Select>
              <Button type="submit" size="sm">Save Barcode Preferences</Button>
            </Card>
          )}

          {active === 'team' && (
            <Card className="space-y-3 p-5">
              <h2 className="text-sm font-semibold">Team & Permissions</h2>
              {mode === 'demo' ? (
                <>
                  <p className="text-xs text-slate-500">
                    Role preview is enabled in <strong>Demo Mode</strong> only to inspect staff visibility.
                  </p>
                  <Select
                    label="Preview Role"
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                  >
                    <option value="owner">Owner (Full Access)</option>
                    <option value="manager">Manager</option>
                    <option value="sales">Sales Employee</option>
                    <option value="inventory">Inventory Employee</option>
                    <option value="accountant">Accountant</option>
                  </Select>
                </>
              ) : (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                    <div>
                      <div className="font-semibold">Local Mode Active</div>
                      <p className="mt-0.5">
                        Role switching is disabled in Live mode. Real multi-user employee authentication and server-enforced permissions activate when Supabase Auth is connected.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </Card>
          )}

          {active === 'backup' && (
            <Card className="space-y-4 p-5">
              <div>
                <h2 className="text-sm font-semibold">Backup & Recovery</h2>
                <p className="text-xs text-slate-500">
                  Your records are currently stored on this device. Export regular JSON backups to protect your business data.
                </p>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                  <div className="text-lg font-semibold tabular-nums">{state.products.length}</div>
                  <div className="text-slate-500">Products</div>
                </div>
                <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                  <div className="text-lg font-semibold tabular-nums">{state.sales.length}</div>
                  <div className="text-slate-500">Invoices</div>
                </div>
                <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                  <div className="text-lg font-semibold tabular-nums">{state.orders.length}</div>
                  <div className="text-slate-500">Orders</div>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  onClick={() =>
                    downloadTextFile(
                      `cornea-os-backup-${mode}-${new Date().toISOString().slice(0, 10)}.json`,
                      exportBackupJson(),
                      'application/json'
                    )
                  }
                >
                  <Download className="h-4 w-4" /> Export Full Backup
                </Button>
                <label className="inline-flex h-8 cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
                  <Upload className="h-4 w-4" /> Restore Backup
                  <input type="file" accept="application/json" className="hidden" onChange={handleImport} />
                </label>
                {mode === 'demo' && (
                  <Button type="button" variant="ghost" size="sm" onClick={resetDemoWorkspace}>
                    <RotateCcw className="h-4 w-4" /> Reset Demo Data
                  </Button>
                )}
              </div>
              {restoreMsg && (
                <div
                  className={`rounded-xl p-3 text-xs ${
                    restoreMsg.ok
                      ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
                      : 'bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-200'
                  }`}
                >
                  {restoreMsg.text}
                </div>
              )}
            </Card>
          )}

          {active === 'storage' && (
            <Card className="space-y-3 p-5 text-xs">
              <h2 className="text-sm font-semibold">Storage & Synchronization</h2>
              <p className="text-slate-600 dark:text-slate-300">
                {isSupabaseConfigured
                  ? 'Connected to Supabase cloud backend.'
                  : 'Your records are currently stored on this device. Export regular backups to protect your business data.'}
              </p>
              <div className="divide-y divide-slate-100 rounded-xl border border-slate-200/80 dark:divide-slate-800 dark:border-slate-800">
                <div className="flex justify-between px-3.5 py-2.5">
                  <span className="text-slate-500">Storage Mode</span>
                  <span className="font-medium">{isSupabaseConfigured ? 'Cloud (Supabase)' : 'Local Mode (This Device)'}</span>
                </div>
                <div className="flex justify-between px-3.5 py-2.5">
                  <span className="text-slate-500">Active Workspace</span>
                  <span className="font-medium capitalize">{mode}</span>
                </div>
                <div className="flex justify-between px-3.5 py-2.5">
                  <span className="text-slate-500">Total Stored Records</span>
                  <span className="font-medium tabular-nums">{totalRecords}</span>
                </div>
                <div className="flex justify-between px-3.5 py-2.5">
                  <span className="text-slate-500">Cloud Sync</span>
                  <span className="font-medium">{isSupabaseConfigured ? 'Active' : 'Not Configured'}</span>
                </div>
              </div>
            </Card>
          )}
        </form>
      </div>
    </div>
  );
}
