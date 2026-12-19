import { useState } from 'react';
import { Plus, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../lib/store';
import { formatINR, formatShortDate } from '../lib/utils';
import { Badge, Button, Card, EmptyState, Input, PageHeader, Select } from '../components/ui';

export function PurchasesPage() {
  const { state, addPurchase } = useStore();
  const [showAdd, setShowAdd] = useState(false);
  const [supplierId, setSupplierId] = useState('');
  const [productId, setProductId] = useState('');
  const [qtyOrdered, setQtyOrdered] = useState('5');
  const [qtyReceived, setQtyReceived] = useState('5');
  const [unitCost, setUnitCost] = useState('0');
  const [paidAmount, setPaidAmount] = useState('0');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supplierId || !productId) return;
    addPurchase({
      supplierId,
      productId,
      qtyOrdered: Math.max(1, Number(qtyOrdered) || 1),
      qtyReceived: Math.max(0, Number(qtyReceived) || 0),
      unitCost: Math.max(0, Number(unitCost) || 0),
      paidAmount: Math.max(0, Number(paidAmount) || 0),
    });
    setShowAdd(false);
  };

  return (
    <div>
      <PageHeader
        title="Purchases & Stock Receipts"
        subtitle="Receiving stock automatically logs inventory movements"
        action={
          <Button size="sm" onClick={() => setShowAdd(true)}>
            <Plus className="h-4 w-4" /> Receive Stock
          </Button>
        }
      />

      {state.purchases.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag className="h-6 w-6" />}
          title="No purchase receipts yet"
          description="Record incoming supplier deliveries to automatically update stock quantities and payable balances."
          action={<Button onClick={() => setShowAdd(true)}><Plus className="h-4 w-4" /> Receive Stock</Button>}
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
                <tr>
                  <th className="px-4 py-3">PO #</th>
                  <th className="px-4 py-3">Supplier</th>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Received</th>
                  <th className="px-4 py-3">Total Cost</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {state.purchases.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3 font-mono text-xs">{p.poNumber}</td>
                    <td className="px-4 py-3 text-xs">{p.supplierName}</td>
                    <td className="px-4 py-3 text-xs font-medium">{p.productName}</td>
                    <td className="px-4 py-3 text-xs">{p.qtyReceived} / {p.qtyOrdered}</td>
                    <td className="px-4 py-3 text-xs font-semibold">
                      {formatINR(p.totalCost)}
                      <div className="font-normal text-slate-500">{formatShortDate(p.createdAt)}</div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={p.status === 'received' ? 'green' : 'amber'}>{p.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3">
          <form onSubmit={handleAdd} className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl dark:bg-slate-900">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold">Receive Purchase Stock</h2>
              <button type="button" onClick={() => setShowAdd(false)}><X className="h-5 w-5" /></button>
            </div>
            <div className="space-y-3">
              <Select label="Supplier *" required value={supplierId} onChange={(e) => setSupplierId(e.target.value)}>
                <option value="">Select supplier...</option>
                {state.suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </Select>
              <Select label="Product *" required value={productId} onChange={(e) => {
                setProductId(e.target.value);
                const prd = state.products.find((x) => x.id === e.target.value);
                if (prd) setUnitCost(String(prd.purchasePrice));
              }}>
                <option value="">Select product...</option>
                {state.products.filter((p) => !p.isCustomOrder).map((p) => <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>)}
              </Select>
              <div className="grid grid-cols-2 gap-2">
                <Input label="Qty Ordered" type="number" min="1" value={qtyOrdered} onChange={(e) => setQtyOrdered(e.target.value)} />
                <Input label="Qty Received" type="number" min="0" value={qtyReceived} onChange={(e) => setQtyReceived(e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Input label="Unit Cost (₹)" type="number" min="0" value={unitCost} onChange={(e) => setUnitCost(e.target.value)} />
                <Input label="Paid Now (₹)" type="number" min="0" value={paidAmount} onChange={(e) => setPaidAmount(e.target.value)} />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setShowAdd(false)}>Cancel</Button>
              <Button type="submit">Save Receipt</Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
