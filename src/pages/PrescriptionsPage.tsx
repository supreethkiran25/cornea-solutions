import { useState } from 'react';
import { Eye, Plus, ShieldCheck, X } from 'lucide-react';
import { useStore } from '../lib/store';
import { prescriptionSchema } from '../lib/validation';
import { Badge, Button, Card, EmptyState, Input, PageHeader, Select } from '../components/ui';

export function PrescriptionsPage() {
  const { state, addPrescription, role } = useStore();
  const [showAdd, setShowAdd] = useState(false);
  const [error, setError] = useState('');

  const [customerId, setCustomerId] = useState('');
  const [rxDate, setRxDate] = useState(new Date().toISOString().slice(0, 10));
  const [odSph, setOdSph] = useState('');
  const [odCyl, setOdCyl] = useState('');
  const [odAxis, setOdAxis] = useState('');
  const [odAdd, setOdAdd] = useState('');
  const [osSph, setOsSph] = useState('');
  const [osCyl, setOsCyl] = useState('');
  const [osAxis, setOsAxis] = useState('');
  const [osAdd, setOsAdd] = useState('');
  const [pd, setPd] = useState('');
  const [fittingHeight, setFittingHeight] = useState('');
  const [prescriber, setPrescriber] = useState('');
  const [notes, setNotes] = useState('');

  const authorized = ['owner', 'manager', 'sales'].includes(role);

  if (!authorized) {
    return (
      <Card className="p-8 text-center">
        <ShieldCheck className="mx-auto mb-2 h-8 w-8 text-slate-400" />
        <h2 className="text-base font-semibold">Restricted Record</h2>
        <p className="mt-1 text-sm text-slate-500">
          Your current role ({role}) does not have permission to view customer prescription records.
        </p>
      </Card>
    );
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const parsed = prescriptionSchema.safeParse({
      customerId, rxDate, odSph, odCyl, odAxis, odAdd, osSph, osCyl, osAxis, osAdd, pd, fittingHeight, prescriber, notes,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Check prescription values');
      return;
    }
    const customer = state.customers.find((c) => c.id === customerId);
    if (!customer) {
      setError('Select a customer');
      return;
    }
    addPrescription({
      ...parsed.data,
      customerName: customer.name,
    });
    setShowAdd(false);
    setOdSph(''); setOdCyl(''); setOdAxis(''); setOdAdd('');
    setOsSph(''); setOsCyl(''); setOsAxis(''); setOsAdd('');
    setPd(''); setFittingHeight(''); setPrescriber(''); setNotes('');
  };

  return (
    <div>
      <PageHeader
        title="Prescriptions"
        subtitle="Record OD/OS values supplied by qualified professionals or customers"
        action={
          <Button size="sm" onClick={() => setShowAdd(true)}>
            <Plus className="h-4 w-4" /> Record Prescription
          </Button>
        }
      />

      <div className="mb-4 rounded-xl border border-blue-100 bg-blue-50/60 px-4 py-2.5 text-xs text-optical-700 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200">
        Records only externally supplied prescription values. Cornea OS does not perform diagnoses or generate clinical recommendations.
      </div>

      {state.prescriptions.length === 0 ? (
        <EmptyState
          icon={<Eye className="h-6 w-6" />}
          title="No prescriptions recorded"
          description="Attach customer-supplied OD/OS values so they can be linked to optical orders."
          action={<Button onClick={() => setShowAdd(true)}><Plus className="h-4 w-4" /> Record Prescription</Button>}
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {state.prescriptions.map((r) => (
            <Card key={r.id} className="p-4">
              <div className="mb-3 flex items-start justify-between">
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white">{r.customerName}</div>
                  <div className="text-xs text-slate-500">{r.rxDate} · {r.prescriber || 'Supplied Rx'}</div>
                </div>
                <Badge tone="blue">PD {r.pd || '—'}</Badge>
              </div>
              <table className="w-full text-center text-xs">
                <thead className="bg-slate-50 text-slate-500 dark:bg-slate-800">
                  <tr>
                    <th className="py-1.5 text-left pl-2">Eye</th>
                    <th>SPH</th>
                    <th>CYL</th>
                    <th>AXIS</th>
                    <th>ADD</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
                  <tr>
                    <td className="py-1.5 text-left pl-2 font-sans font-semibold">OD (R)</td>
                    <td>{r.odSph || '—'}</td>
                    <td>{r.odCyl || '—'}</td>
                    <td>{r.odAxis || '—'}</td>
                    <td>{r.odAdd || '—'}</td>
                  </tr>
                  <tr>
                    <td className="py-1.5 text-left pl-2 font-sans font-semibold">OS (L)</td>
                    <td>{r.osSph || '—'}</td>
                    <td>{r.osCyl || '—'}</td>
                    <td>{r.osAxis || '—'}</td>
                    <td>{r.osAdd || '—'}</td>
                  </tr>
                </tbody>
              </table>
              {r.notes && <div className="mt-2.5 text-xs text-slate-500">{r.notes}</div>}
            </Card>
          ))}
        </div>
      )}

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3">
          <form onSubmit={handleSave} className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-5 shadow-xl dark:bg-slate-900">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold">Record Supplied Prescription</h2>
              <button type="button" onClick={() => setShowAdd(false)}><X className="h-5 w-5" /></button>
            </div>
            {error && <div className="mb-3 rounded-lg bg-rose-50 p-2.5 text-xs text-rose-700">{error}</div>}
            <div className="grid gap-3 sm:grid-cols-2">
              <Select label="Customer *" required value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
                <option value="">Select customer...</option>
                {state.customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </Select>
              <Input label="Prescription Date *" type="date" required value={rxDate} onChange={(e) => setRxDate(e.target.value)} />
            </div>

            <div className="mt-4 text-xs font-semibold text-slate-700 dark:text-slate-300">Right Eye — OD</div>
            <div className="mt-1.5 grid grid-cols-4 gap-2">
              <Input label="SPH" placeholder="-1.50" value={odSph} onChange={(e) => setOdSph(e.target.value)} />
              <Input label="CYL" placeholder="-0.50" value={odCyl} onChange={(e) => setOdCyl(e.target.value)} />
              <Input label="AXIS" placeholder="0-180" value={odAxis} onChange={(e) => setOdAxis(e.target.value)} />
              <Input label="ADD" placeholder="+1.50" value={odAdd} onChange={(e) => setOdAdd(e.target.value)} />
            </div>

            <div className="mt-3 text-xs font-semibold text-slate-700 dark:text-slate-300">Left Eye — OS</div>
            <div className="mt-1.5 grid grid-cols-4 gap-2">
              <Input label="SPH" placeholder="-1.75" value={osSph} onChange={(e) => setOsSph(e.target.value)} />
              <Input label="CYL" placeholder="-0.25" value={osCyl} onChange={(e) => setOsCyl(e.target.value)} />
              <Input label="AXIS" placeholder="0-180" value={osAxis} onChange={(e) => setOsAxis(e.target.value)} />
              <Input label="ADD" placeholder="+1.50" value={osAdd} onChange={(e) => setOsAdd(e.target.value)} />
            </div>

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <Input label="PD (mm)" placeholder="62" value={pd} onChange={(e) => setPd(e.target.value)} />
              <Input label="Fitting Height (mm)" placeholder="20" value={fittingHeight} onChange={(e) => setFittingHeight(e.target.value)} />
              <Input label="Prescribing Professional" value={prescriber} onChange={(e) => setPrescriber(e.target.value)} />
              <Input label="Notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setShowAdd(false)}>Cancel</Button>
              <Button type="submit">Save Prescription</Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
