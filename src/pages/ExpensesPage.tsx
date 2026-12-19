import { useState } from 'react';
import { Plus, Receipt, X } from 'lucide-react';
import { useStore } from '../lib/store';
import { Expense, PaymentMethod } from '../lib/types';
import { formatINR } from '../lib/utils';
import { Badge, Button, Card, EmptyState, Input, PageHeader, Select } from '../components/ui';

const CATEGORIES: Expense['category'][] = [
  'Rent', 'Electricity', 'Salaries', 'Packaging', 'Transportation', 'Laboratory', 'Marketing', 'Maintenance', 'Miscellaneous',
];

export function ExpensesPage() {
  const { state, addExpense } = useStore();
  const [showAdd, setShowAdd] = useState(false);
  const [category, setCategory] = useState<Expense['category']>('Electricity');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<PaymentMethod>('upi');
  const [expenseDate, setExpenseDate] = useState(new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState('');

  const totalExpenses = state.expenses.reduce((s, e) => s + e.amount, 0);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!Number(amount)) return;
    addExpense({ category, amount: Number(amount), method, expenseDate, notes });
    setAmount('');
    setNotes('');
    setShowAdd(false);
  };

  return (
    <div>
      <PageHeader
        title="Expenses"
        subtitle={`Total recorded: ${formatINR(totalExpenses)}`}
        action={
          <Button size="sm" onClick={() => setShowAdd(true)}>
            <Plus className="h-4 w-4" /> Record Expense
          </Button>
        }
      />

      {state.expenses.length === 0 ? (
        <EmptyState
          icon={<Receipt className="h-6 w-6" />}
          title="No expenses recorded"
          description="Track rent, electricity, salaries, packaging, and lab expenses to estimate operating profit."
          action={<Button onClick={() => setShowAdd(true)}><Plus className="h-4 w-4" /> Record Expense</Button>}
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Notes</th>
                  <th className="px-4 py-3">Method</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {state.expenses.map((e) => (
                  <tr key={e.id}>
                    <td className="px-4 py-3 text-xs">{e.expenseDate}</td>
                    <td className="px-4 py-3"><Badge>{e.category}</Badge></td>
                    <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">{e.notes || '—'}</td>
                    <td className="px-4 py-3 text-xs uppercase">{e.method.replace('_', ' ')}</td>
                    <td className="px-4 py-3 text-right font-semibold">{formatINR(e.amount)}</td>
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
              <h2 className="text-base font-semibold">Record Expense</h2>
              <button type="button" onClick={() => setShowAdd(false)}><X className="h-5 w-5" /></button>
            </div>
            <div className="space-y-3">
              <Select label="Category" value={category} onChange={(e) => setCategory(e.target.value as Expense['category'])}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </Select>
              <Input label="Amount (₹) *" type="number" min="1" required value={amount} onChange={(e) => setAmount(e.target.value)} />
              <div className="grid grid-cols-2 gap-2">
                <Select label="Payment Method" value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)}>
                  <option value="cash">Cash</option>
                  <option value="upi">UPI</option>
                  <option value="bank_transfer">Bank Transfer</option>
                  <option value="debit_card">Debit Card</option>
                </Select>
                <Input label="Date" type="date" value={expenseDate} onChange={(e) => setExpenseDate(e.target.value)} />
              </div>
              <Input label="Notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setShowAdd(false)}>Cancel</Button>
              <Button type="submit">Save Expense</Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
