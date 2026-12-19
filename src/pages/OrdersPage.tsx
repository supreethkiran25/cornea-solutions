import { useState } from 'react';
import { Plus, ClipboardList, X, Printer, MessageCircle } from 'lucide-react';
import { useStore } from '../lib/store';
import { OrderStatus } from '../lib/types';
import { buildWhatsAppLink, formatINR } from '../lib/utils';
import { Badge, Button, Card, EmptyState, Input, PageHeader, Select } from '../components/ui';

const STATUS_FLOW: { value: OrderStatus; label: string }[] = [
  { value: 'draft', label: 'Draft' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'awaiting_lenses', label: 'Awaiting Lenses' },
  { value: 'sent_to_lab', label: 'Sent to Lab' },
  { value: 'lens_received', label: 'Lens Received' },
  { value: 'assembly', label: 'Assembly' },
  { value: 'quality_check', label: 'Quality Check' },
  { value: 'ready', label: 'Ready' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

export function OrdersPage() {
  const { state, createOpticalOrder, transitionOrder, addCustomer } = useStore();
  const [view, setView] = useState<'list' | 'kanban'>('list');
  const [showNew, setShowNew] = useState(false);

  const [customerId, setCustomerId] = useState('');
  const [newCustomerName, setNewCustomerName] = useState('');
  const [newCustomerPhone, setNewCustomerPhone] = useState('');
  const [frameProductId, setFrameProductId] = useState('');
  const [lensDescription, setLensDescription] = useState('');
  const [prescriptionId, setPrescriptionId] = useState('');
  const [labId, setLabId] = useState('');
  const [totalAmount, setTotalAmount] = useState('');
  const [advancePaid, setAdvancePaid] = useState('0');
  const [expectedDeliveryDate, setExpectedDeliveryDate] = useState(
    new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10)
  );
  const [instructions, setInstructions] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    let finalCustomerId = customerId;
    if (customerId === '__new__') {
      if (!newCustomerName.trim()) {
        alert('Enter the new customer name.');
        return;
      }
      const created = addCustomer({
        name: newCustomerName.trim(),
        phone: newCustomerPhone.trim() || '—',
        email: '',
        address: '',
        notes: 'Added from Optical Order',
        marketingConsent: false,
      });
      finalCustomerId = created.id;
    }
    const frame = state.products.find((p) => p.id === frameProductId);
    const res = createOpticalOrder({
      customerId: finalCustomerId,
      frameProductId: frame?.id,
      frameName: frame?.name || 'Customer Frame',
      lensDescription: lensDescription || 'Custom Prescription Lenses',
      prescriptionId: prescriptionId || undefined,
      labId: labId || undefined,
      totalAmount: Number(totalAmount) || 0,
      advancePaid: Number(advancePaid) || 0,
      expectedDeliveryDate,
      instructions,
    });
    if (!res.ok) {
      alert(res.error);
      return;
    }
    setShowNew(false);
    setCustomerId('');
    setNewCustomerName('');
    setNewCustomerPhone('');
    setLensDescription('');
    setTotalAmount('');
    setAdvancePaid('0');
    setInstructions('');
  };

  return (
    <div>
      <PageHeader
        title="Optical Orders"
        subtitle="Track spectacles from prescription to laboratory to delivery"
        action={
          <>
            <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 text-xs dark:border-slate-700 dark:bg-slate-900">
              <button
                onClick={() => setView('list')}
                className={`rounded-md px-2.5 py-1 font-medium ${view === 'list' ? 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white' : 'text-slate-500'}`}
              >
                List
              </button>
              <button
                onClick={() => setView('kanban')}
                className={`rounded-md px-2.5 py-1 font-medium ${view === 'kanban' ? 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white' : 'text-slate-500'}`}
              >
                Kanban
              </button>
            </div>
            <Button size="sm" onClick={() => setShowNew(true)}>
              <Plus className="h-4 w-4" /> New Order
            </Button>
          </>
        }
      />

      {state.orders.length === 0 ? (
        <EmptyState
          icon={<ClipboardList className="h-6 w-6" />}
          title="No optical orders yet"
          description="Create an order to reserve a frame, attach a supplied prescription, assign a lab, and track advance/balance payments."
          action={
            <Button onClick={() => setShowNew(true)}>
              <Plus className="h-4 w-4" /> Create First Order
            </Button>
          }
        />
      ) : view === 'list' ? (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
                <tr>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Frame & Lenses</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {state.orders.map((o) => (
                  <tr key={o.id}>
                    <td className="px-4 py-3">
                      <div className="font-mono text-xs font-semibold">{o.orderNumber}</div>
                      <div className="text-[11px] text-slate-500">Due {o.expectedDeliveryDate}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium">{o.customerName}</div>
                      <div className="text-xs text-slate-500">{o.customerPhone}</div>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <div className="font-medium">{o.frameName}</div>
                      <div className="text-slate-500">{o.lensDescription}</div>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <div className="font-semibold">{formatINR(o.totalAmount)}</div>
                      <div className="text-slate-500">Adv {formatINR(o.advancePaid)}</div>
                      {o.balanceAmount > 0 && (
                        <Badge tone="amber">Bal {formatINR(o.balanceAmount)}</Badge>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={o.status}
                        onChange={(e) => transitionOrder(o.id, e.target.value as OrderStatus)}
                        className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                      >
                        {STATUS_FLOW.map((s) => (
                          <option key={s.value} value={s.value}>{s.label}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {o.status === 'ready' && o.customerPhone && (
                          <a
                            href={buildWhatsAppLink(
                              o.customerPhone,
                              `Hello ${o.customerName}, your spectacles (${o.orderNumber}) at Cornea Solutions, Saraswathipuram are ready for collection. Balance due: ${formatINR(o.balanceAmount)}.`
                            )}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 text-xs font-medium text-emerald-700"
                          >
                            <MessageCircle className="h-3.5 w-3.5" /> Ready
                          </a>
                        )}
                        {o.balanceAmount > 0 && o.status !== 'cancelled' && (
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => transitionOrder(o.id, 'delivered', 'Balance collected & delivered', o.balanceAmount)}
                          >
                            Collect & Deliver
                          </Button>
                        )}
                        <Button size="sm" variant="ghost" onClick={() => window.print()}>
                          <Printer className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <div className="flex gap-3 overflow-x-auto pb-4">
          {['confirmed', 'sent_to_lab', 'assembly', 'ready', 'delivered'].map((col) => {
            const items = state.orders.filter((o) => o.status === col);
            return (
              <div key={col} className="w-64 shrink-0 rounded-2xl border border-slate-200/80 bg-slate-100/60 p-3 dark:border-slate-800 dark:bg-slate-900/60">
                <div className="mb-2.5 flex items-center justify-between text-xs font-semibold capitalize text-slate-700 dark:text-slate-300">
                  <span>{col.replace(/_/g, ' ')}</span>
                  <Badge>{items.length}</Badge>
                </div>
                <div className="space-y-2">
                  {items.map((o) => (
                    <Card key={o.id} className="p-3 text-xs">
                      <div className="font-mono text-[11px] text-slate-500">{o.orderNumber}</div>
                      <div className="mt-0.5 font-semibold text-slate-900 dark:text-white">{o.customerName}</div>
                      <div className="mt-0.5 text-slate-500">{o.frameName}</div>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="font-medium">{formatINR(o.totalAmount)}</span>
                        {o.balanceAmount > 0 && <Badge tone="amber">Due {formatINR(o.balanceAmount)}</Badge>}
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showNew && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3">
          <form
            onSubmit={handleCreate}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-5 shadow-xl dark:bg-slate-900"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold">Create Optical Order</h2>
              <button type="button" onClick={() => setShowNew(false)}><X className="h-5 w-5" /></button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Select label="Customer *" required value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
                <option value="">Select customer...</option>
                <option value="__new__">+ Add new customer</option>
                {state.customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </Select>
              {customerId === '__new__' && (
                <>
                  <Input
                    label="New Customer Name *"
                    required
                    value={newCustomerName}
                    onChange={(e) => setNewCustomerName(e.target.value)}
                    placeholder="e.g. Suresh Gowda"
                  />
                  <Input
                    label="Phone Number"
                    value={newCustomerPhone}
                    onChange={(e) => setNewCustomerPhone(e.target.value)}
                    placeholder="e.g. 9876543210"
                  />
                </>
              )}
              <Select label="Frame (Reserves 1 unit)" value={frameProductId} onChange={(e) => {
                setFrameProductId(e.target.value);
                const f = state.products.find((p) => p.id === e.target.value);
                if (f && !totalAmount) setTotalAmount(String(f.sellingPrice));
              }}>
                <option value="">Customer's own frame</option>
                {state.products.map((p) => <option key={p.id} value={p.id}>{p.name} (Stock: {p.stockQty})</option>)}
              </Select>
              <Input label="Lens Description *" required value={lensDescription} onChange={(e) => setLensDescription(e.target.value)} placeholder="e.g. Blue-Cut SV 1.56" />
              <Select label="Supplied Prescription" value={prescriptionId} onChange={(e) => setPrescriptionId(e.target.value)}>
                <option value="">None attached</option>
                {state.prescriptions.map((r) => <option key={r.id} value={r.id}>{r.customerName} ({r.rxDate})</option>)}
              </Select>
              <Select label="Assigned Lab" value={labId} onChange={(e) => setLabId(e.target.value)}>
                <option value="">In-house / Unassigned</option>
                {state.suppliers.filter((s) => s.type !== 'supplier').map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </Select>
              <Input label="Expected Delivery" type="date" value={expectedDeliveryDate} onChange={(e) => setExpectedDeliveryDate(e.target.value)} />
              <Input label="Total Amount (₹) *" type="number" min="0" required value={totalAmount} onChange={(e) => setTotalAmount(e.target.value)} />
              <Input label="Advance Paid (₹)" type="number" min="0" value={advancePaid} onChange={(e) => setAdvancePaid(e.target.value)} />
            </div>
            <div className="mt-3">
              <Input label="Special Instructions" value={instructions} onChange={(e) => setInstructions(e.target.value)} placeholder="Edge polish, tint, fitting notes..." />
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setShowNew(false)}>Cancel</Button>
              <Button type="submit">Create Order & Reserve Frame</Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
