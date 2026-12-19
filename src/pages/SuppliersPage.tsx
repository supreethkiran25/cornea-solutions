import { useState } from 'react';
import { Plus, Truck, X } from 'lucide-react';
import { useStore } from '../lib/store';
import { formatINR } from '../lib/utils';
import { Badge, Button, Card, EmptyState, Input, PageHeader, Select } from '../components/ui';

export function SuppliersPage() {
  const { state, addSupplier } = useStore();
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [type, setType] = useState<'supplier' | 'laboratory' | 'both'>('supplier');
  const [contactPerson, setContactPerson] = useState('');
  const [phone, setPhone] = useState('');
  const [paymentTerms, setPaymentTerms] = useState('Net 30');
  const [gstin, setGstin] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addSupplier({
      name: name.trim(),
      type,
      contactPerson,
      phone,
      email: '',
      address: '',
      gstin,
      paymentTerms,
    });
    setName('');
    setContactPerson('');
    setPhone('');
    setGstin('');
    setShowAdd(false);
  };

  return (
    <div>
      <PageHeader
        title="Suppliers & Laboratories"
        subtitle="Manage frame vendors and prescription lens labs"
        action={
          <Button size="sm" onClick={() => setShowAdd(true)}>
            <Plus className="h-4 w-4" /> Add Supplier / Lab
          </Button>
        }
      />

      {state.suppliers.length === 0 ? (
        <EmptyState
          icon={<Truck className="h-6 w-6" />}
          title="No suppliers or labs yet"
          description="Add your optical frame suppliers and lens laboratories to track purchases and pending balances."
          action={<Button onClick={() => setShowAdd(true)}><Plus className="h-4 w-4" /> Add Supplier</Button>}
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {state.suppliers.map((s) => (
            <Card key={s.id} className="p-4">
              <div className="flex items-start justify-between">
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white">{s.name}</div>
                  <div className="text-xs text-slate-500">{s.contactPerson || '—'} · {s.paymentTerms}</div>
                </div>
                <Badge tone={s.type === 'laboratory' ? 'blue' : 'neutral'}>{s.type}</Badge>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs dark:border-slate-800">
                <span className="text-slate-500">Balance Due</span>
                <span className="font-semibold">{formatINR(s.balanceDue)}</span>
              </div>
            </Card>
          ))}
        </div>
      )}

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3">
          <form onSubmit={handleAdd} className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl dark:bg-slate-900">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold">Add Supplier / Laboratory</h2>
              <button type="button" onClick={() => setShowAdd(false)}><X className="h-5 w-5" /></button>
            </div>
            <div className="space-y-3">
              <Input label="Name *" required value={name} onChange={(e) => setName(e.target.value)} />
              <Select label="Type" value={type} onChange={(e) => setType(e.target.value as 'supplier' | 'laboratory' | 'both')}>
                <option value="supplier">Supplier</option>
                <option value="laboratory">Optical Laboratory</option>
                <option value="both">Both</option>
              </Select>
              <Input label="Contact Person" value={contactPerson} onChange={(e) => setContactPerson(e.target.value)} />
              <Input label="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
              <Input label="Payment Terms" value={paymentTerms} onChange={(e) => setPaymentTerms(e.target.value)} />
              <Input label="GSTIN (optional)" value={gstin} onChange={(e) => setGstin(e.target.value)} />
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setShowAdd(false)}>Cancel</Button>
              <Button type="submit">Save</Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
