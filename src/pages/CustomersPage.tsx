import { useMemo, useState } from 'react';
import { Plus, Search, Users, MessageCircle, X } from 'lucide-react';
import { useStore } from '../lib/store';
import { buildWhatsAppLink, formatINR } from '../lib/utils';
import { Badge, Button, Card, EmptyState, Input, PageHeader } from '../components/ui';

export function CustomersPage() {
  const { state, addCustomer } = useStore();
  const [query, setQuery] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [marketingConsent, setMarketingConsent] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.customers.filter(
      (c) => !q || c.name.toLowerCase().includes(q) || c.phone.toLowerCase().includes(q)
    );
  }, [state.customers, query]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    addCustomer({ name: name.trim(), phone: phone.trim(), email, address, notes, marketingConsent });
    setName('');
    setPhone('');
    setEmail('');
    setAddress('');
    setNotes('');
    setMarketingConsent(false);
    setShowAdd(false);
  };

  return (
    <div>
      <PageHeader
        title="Customers"
        subtitle={`${state.customers.length} customer records`}
        action={
          <Button size="sm" onClick={() => setShowAdd(true)}>
            <Plus className="h-4 w-4" /> Add Customer
          </Button>
        }
      />

      <div className="relative mb-4">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search customer name or phone..."
          className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm dark:border-slate-700 dark:bg-slate-900"
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Users className="h-6 w-6" />}
          title="No customers yet"
          description="Register customers to track optical orders, prescriptions, purchase history, and outstanding balances."
          action={<Button onClick={() => setShowAdd(true)}><Plus className="h-4 w-4" /> Add Customer</Button>}
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Consent</th>
                  <th className="px-4 py-3">Balance Due</th>
                  <th className="px-4 py-3 text-right">Message</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((c) => (
                  <tr key={c.id}>
                    <td className="px-4 py-3">
                      <div className="font-medium">{c.name}</div>
                      <div className="text-xs text-slate-500">{c.address || '—'}</div>
                    </td>
                    <td className="px-4 py-3 text-xs font-mono">{c.phone}</td>
                    <td className="px-4 py-3">
                      <Badge tone={c.marketingConsent ? 'green' : 'neutral'}>
                        {c.marketingConsent ? 'Opted in' : 'No'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 font-medium">
                      {c.outstandingBalance > 0 ? (
                        <Badge tone="amber">{formatINR(c.outstandingBalance)}</Badge>
                      ) : (
                        <span className="text-xs text-slate-400">₹0</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <a
                        href={buildWhatsAppLink(
                          c.phone,
                          `Hello ${c.name}, greeting from Cornea Solutions, Saraswathipuram, Mysuru.`
                        )}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs font-medium text-emerald-700 hover:bg-emerald-50 dark:border-slate-700"
                      >
                        <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                      </a>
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
              <h2 className="text-base font-semibold">Add Customer</h2>
              <button type="button" onClick={() => setShowAdd(false)}><X className="h-5 w-5" /></button>
            </div>
            <div className="space-y-3">
              <Input label="Full Name *" required value={name} onChange={(e) => setName(e.target.value)} />
              <Input label="Phone Number *" required value={phone} onChange={(e) => setPhone(e.target.value)} />
              <Input label="Email (optional)" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              <Input label="Address (optional)" value={address} onChange={(e) => setAddress(e.target.value)} />
              <Input label="Notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
              <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                <input type="checkbox" checked={marketingConsent} onChange={(e) => setMarketingConsent(e.target.checked)} />
                Customer explicitly consented to WhatsApp reminders/updates
              </label>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setShowAdd(false)}>Cancel</Button>
              <Button type="submit">Save Customer</Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
