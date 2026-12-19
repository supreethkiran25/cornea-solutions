import { useState } from 'react';
import { Plus, Wrench, X } from 'lucide-react';
import { useStore } from '../lib/store';
import { ServiceRequest } from '../lib/types';
import { formatINR, formatShortDate } from '../lib/utils';
import { Badge, Button, Card, EmptyState, Input, PageHeader, Select } from '../components/ui';

const TYPES: ServiceRequest['type'][] = [
  'Frame repair',
  'Lens replacement',
  'Warranty claim',
  'Frame exchange',
  'Nose pad replacement',
  'Adjustment',
];

export function ServiceRequestsPage() {
  const { state, addServiceRequest, updateServiceStatus } = useStore();
  const [showAdd, setShowAdd] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [type, setType] = useState<ServiceRequest['type']>('Frame repair');
  const [productDescription, setProductDescription] = useState('');
  const [issue, setIssue] = useState('');
  const [charges, setCharges] = useState('0');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !issue.trim()) return;
    addServiceRequest({
      customerName: customerName.trim(),
      type,
      productDescription: productDescription.trim() || 'Eyewear',
      issue: issue.trim(),
      charges: Math.max(0, Number(charges) || 0),
      status: 'open',
    });
    setCustomerName('');
    setProductDescription('');
    setIssue('');
    setCharges('0');
    setShowAdd(false);
  };

  return (
    <div>
      <PageHeader
        title="Repairs & Warranties"
        subtitle="Track frame repairs, nose pad replacements, adjustments, and warranty claims"
        action={
          <Button size="sm" onClick={() => setShowAdd(true)}>
            <Plus className="h-4 w-4" /> New Request
          </Button>
        }
      />

      {state.serviceRequests.length === 0 ? (
        <EmptyState
          icon={<Wrench className="h-6 w-6" />}
          title="No service requests yet"
          description="Log customer repairs, lens replacements, adjustments, or warranty claims to track completion status and charges."
          action={
            <Button onClick={() => setShowAdd(true)}>
              <Plus className="h-4 w-4" /> Log First Request
            </Button>
          }
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
                <tr>
                  <th className="px-4 py-3">Request #</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Service / Issue</th>
                  <th className="px-4 py-3">Charges</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {state.serviceRequests.map((r) => (
                  <tr key={r.id}>
                    <td className="px-4 py-3">
                      <div className="font-mono text-xs font-semibold">{r.requestNumber}</div>
                      <div className="text-[11px] text-slate-500">{formatShortDate(r.createdAt)}</div>
                    </td>
                    <td className="px-4 py-3 font-medium">{r.customerName}</td>
                    <td className="px-4 py-3 text-xs">
                      <div className="font-medium">{r.type} · {r.productDescription}</div>
                      <div className="text-slate-500">{r.issue}</div>
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold">{formatINR(r.charges)}</td>
                    <td className="px-4 py-3">
                      <select
                        value={r.status}
                        onChange={(e) =>
                          updateServiceStatus(r.id, e.target.value as ServiceRequest['status'])
                        }
                        className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                      >
                        <option value="open">Open</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                      </select>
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
          <form
            onSubmit={handleAdd}
            className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl dark:bg-slate-900"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold">New Repair / Warranty Request</h2>
              <button type="button" onClick={() => setShowAdd(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3">
              <Input
                label="Customer Name *"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
              <Select
                label="Request Type"
                value={type}
                onChange={(e) => setType(e.target.value as ServiceRequest['type'])}
              >
                {TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </Select>
              <Input
                label="Product / Frame Description"
                value={productDescription}
                onChange={(e) => setProductDescription(e.target.value)}
                placeholder="e.g. Black Titanium Frame"
              />
              <Input
                label="Issue Description *"
                required
                value={issue}
                onChange={(e) => setIssue(e.target.value)}
                placeholder="e.g. Loose hinge / nose pad missing"
              />
              <Input
                label="Estimated Charges (₹)"
                type="number"
                min="0"
                value={charges}
                onChange={(e) => setCharges(e.target.value)}
              />
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setShowAdd(false)}>
                Cancel
              </Button>
              <Button type="submit">Save Request</Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
