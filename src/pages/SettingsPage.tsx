import { useState } from 'react';
import { Download, Upload, RotateCcw, ShieldCheck } from 'lucide-react';
import { useStore } from '../lib/store';
import { UserRole } from '../lib/types';
import { downloadTextFile } from '../lib/utils';
import { Button, Card, Input, PageHeader, Select } from '../components/ui';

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

  const [savedMsg, setSavedMsg] = useState('');
  const [phone, setPhone] = useState(state.settings.phone);
  const [gstin, setGstin] = useState(state.settings.gstin);
  const [invoicePrefix, setInvoicePrefix] = useState(state.settings.invoicePrefix);
  const [orderPrefix, setOrderPrefix] = useState(state.settings.orderPrefix);
  const [taxEnabled, setTaxEnabled] = useState(state.settings.taxEnabled);
  const [defaultTaxRate, setDefaultTaxRate] = useState(String(state.settings.defaultTaxRate));

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      phone,
      gstin,
      invoicePrefix,
      orderPrefix,
      taxEnabled,
      defaultTaxRate: Number(defaultTaxRate) || 0,
      onboardingCompleted: true,
    });
    setSavedMsg('Settings saved.');
    setTimeout(() => setSavedMsg(''), 2500);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    file.text().then((raw) => {
      const res = importBackupJson(raw);
      alert(res.ok ? 'Backup restored successfully.' : res.error);
    });
  };

  return (
    <div>
      <PageHeader
        title="Settings & Backup"
        subtitle="Configure Cornea Solutions store details, tax rules, RBAC preview, and backups"
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="mb-3 text-sm font-semibold">Store & Invoice Configuration</h2>
          <form onSubmit={save} className="space-y-3">
            <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600 dark:bg-slate-800/60 dark:text-slate-300">
              <div className="font-semibold text-slate-900 dark:text-white">{state.settings.businessName}</div>
              <div>{state.settings.address}</div>
              <div>Plus Code: {state.settings.plusCode} · Owner: {state.settings.ownerName}</div>
            </div>
            <Input label="Store Phone Number" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Configure before live billing" />
            <Input label="GSTIN (verify with CA)" value={gstin} onChange={(e) => setGstin(e.target.value)} placeholder="Optional until registered" />
            <div className="grid grid-cols-2 gap-2">
              <Input label="Invoice Prefix" value={invoicePrefix} onChange={(e) => setInvoicePrefix(e.target.value)} />
              <Input label="Order Prefix" value={orderPrefix} onChange={(e) => setOrderPrefix(e.target.value)} />
            </div>
            <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
              <input type="checkbox" checked={taxEnabled} onChange={(e) => setTaxEnabled(e.target.checked)} />
              Enable tax calculation on POS invoices
            </label>
            {taxEnabled && (
              <Input label="Default Tax Rate (%)" type="number" min="0" max="28" value={defaultTaxRate} onChange={(e) => setDefaultTaxRate(e.target.value)} />
            )}
            <div className="flex items-center gap-3 pt-1">
              <Button type="submit" size="sm">Save Configuration</Button>
              {savedMsg && <span className="text-xs text-emerald-600">{savedMsg}</span>}
            </div>
          </form>
        </Card>

        <div className="space-y-4">
          <Card className="p-5">
            <div className="mb-2 flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-optical-500" />
              <h2 className="text-sm font-semibold">Active Role (RBAC Preview)</h2>
            </div>
            <p className="mb-3 text-xs text-slate-500">
              In production with Supabase Auth, roles are enforced server-side via PostgreSQL Row Level Security.
            </p>
            <Select label="Role" value={role} onChange={(e) => setRole(e.target.value as UserRole)}>
              <option value="owner">Owner (Full Access)</option>
              <option value="manager">Manager</option>
              <option value="sales">Sales Employee</option>
              <option value="inventory">Inventory Employee</option>
              <option value="accountant">Accountant</option>
            </Select>
          </Card>

          <Card className="p-5">
            <h2 className="mb-2 text-sm font-semibold">Data Backup & Recovery</h2>
            <p className="mb-3 text-xs text-slate-500">
              Export your complete workspace as JSON for safe offline storage or restore from a previous backup.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => downloadTextFile(`cornea-os-backup-${mode}.json`, exportBackupJson(), 'application/json')}
              >
                <Download className="h-4 w-4" /> Export JSON Backup
              </Button>
              <label className="inline-flex h-8 cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
                <Upload className="h-4 w-4" /> Restore Backup
                <input type="file" accept="application/json" className="hidden" onChange={handleImport} />
              </label>
              {mode === 'demo' && (
                <Button variant="ghost" size="sm" onClick={resetDemoWorkspace}>
                  <RotateCcw className="h-4 w-4" /> Reset Demo Data
                </Button>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
