import { useMemo, useState } from 'react';
import { CalendarCheck, CheckCircle2 } from 'lucide-react';
import { useStore } from '../lib/store';
import { formatINR, isToday, round2 } from '../lib/utils';
import { Badge, Button, Card, Input, PageHeader } from '../components/ui';

interface ClosingRecord {
  id: string;
  date: string;
  openingCash: number;
  cashSales: number;
  upiPayments: number;
  cardPayments: number;
  expenses: number;
  expectedCash: number;
  actualCash: number;
  variance: number;
  notes: string;
  closedBy: string;
  closedAt: string;
}

const CLOSING_STORAGE_KEY = 'cornea_os_daily_closings_v1';

function loadClosings(): ClosingRecord[] {
  try {
    const raw = localStorage.getItem(CLOSING_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as ClosingRecord[]) : [];
  } catch {
    return [];
  }
}

export function DailyClosingPage() {
  const { state, actorName } = useStore();
  const [closings, setClosings] = useState<ClosingRecord[]>(loadClosings);
  const [openingCash, setOpeningCash] = useState('0');
  const [actualCash, setActualCash] = useState('');
  const [notes, setNotes] = useState('');
  const [savedBanner, setSavedBanner] = useState(false);

  const summary = useMemo(() => {
    const todaySales = state.sales.filter((s) => isToday(s.createdAt));
    let cashSales = 0;
    let upiPayments = 0;
    let cardPayments = 0;
    for (const s of todaySales) {
      for (const p of s.payments) {
        if (p.method === 'cash') cashSales += p.amount;
        else if (p.method === 'upi') upiPayments += p.amount;
        else cardPayments += p.amount;
      }
    }
    const todayExpenses = state.expenses
      .filter((e) => e.expenseDate === new Date().toISOString().slice(0, 10) && e.method === 'cash')
      .reduce((sum, e) => sum + e.amount, 0);
    const totalBalances = state.customers.reduce((sum, c) => sum + c.outstandingBalance, 0);
    const opening = Math.max(0, Number(openingCash) || 0);
    const expectedCash = round2(opening + cashSales - todayExpenses);

    return {
      cashSales: round2(cashSales),
      upiPayments: round2(upiPayments),
      cardPayments: round2(cardPayments),
      todayExpenses: round2(todayExpenses),
      totalBalances: round2(totalBalances),
      expectedCash,
    };
  }, [state, openingCash]);

  const actualVal = actualCash === '' ? summary.expectedCash : Math.max(0, Number(actualCash) || 0);
  const variance = round2(actualVal - summary.expectedCash);

  const todayStr = new Date().toISOString().slice(0, 10);
  const todayClosing = closings.find((c) => c.date === todayStr);

  const handleCloseDay = (e: React.FormEvent) => {
    e.preventDefault();
    if (todayClosing) return;
    const record: ClosingRecord = {
      id: `cls_${Date.now()}`,
      date: todayStr,
      openingCash: round2(Number(openingCash) || 0),
      cashSales: summary.cashSales,
      upiPayments: summary.upiPayments,
      cardPayments: summary.cardPayments,
      expenses: summary.todayExpenses,
      expectedCash: summary.expectedCash,
      actualCash: actualVal,
      variance,
      notes,
      closedBy: actorName,
      closedAt: new Date().toISOString(),
    };
    const next = [record, ...closings];
    setClosings(next);
    localStorage.setItem(CLOSING_STORAGE_KEY, JSON.stringify(next));
    setNotes('');
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 3000);
  };

  const handleReopenDay = () => {
    const next = closings.filter((c) => c.date !== todayStr);
    setClosings(next);
    localStorage.setItem(CLOSING_STORAGE_KEY, JSON.stringify(next));
  };

  return (
    <div>
      <PageHeader
        title="Daily Closing"
        subtitle="Reconcile today's cash drawer, UPI, card collections, and expenses"
      />

      {savedBanner && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4" /> Business day closing record saved.
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold">
            <CalendarCheck className="h-4 w-4 text-optical-500" /> Close Today ({new Date().toISOString().slice(0, 10)})
          </h2>
          <form onSubmit={handleCloseDay} className="space-y-3">
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                <div className="text-slate-500">Cash Sales (Today)</div>
                <div className="mt-1 text-base font-semibold">{formatINR(summary.cashSales)}</div>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                <div className="text-slate-500">UPI Payments</div>
                <div className="mt-1 text-base font-semibold">{formatINR(summary.upiPayments)}</div>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                <div className="text-slate-500">Card / Bank</div>
                <div className="mt-1 text-base font-semibold">{formatINR(summary.cardPayments)}</div>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                <div className="text-slate-500">Cash Expenses</div>
                <div className="mt-1 text-base font-semibold">{formatINR(summary.todayExpenses)}</div>
              </div>
            </div>

            <Input
              label="Opening Drawer Cash (₹)"
              type="number"
              min="0"
              value={openingCash}
              onChange={(e) => setOpeningCash(e.target.value)}
            />
            <div className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm dark:border-slate-700">
              <span className="text-slate-600 dark:text-slate-300">Expected Cash in Drawer</span>
              <span className="font-semibold">{formatINR(summary.expectedCash)}</span>
            </div>
            <Input
              label="Actual Counted Cash (₹)"
              type="number"
              min="0"
              placeholder={String(summary.expectedCash)}
              value={actualCash}
              onChange={(e) => setActualCash(e.target.value)}
            />
            <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm dark:bg-slate-800/60">
              <span className="text-slate-600 dark:text-slate-300">Variance (Actual - Expected)</span>
              <Badge tone={variance === 0 ? 'green' : variance > 0 ? 'blue' : 'rose'}>
                {variance >= 0 ? `+${formatINR(variance)}` : formatINR(variance)}
              </Badge>
            </div>
            <Input
              label="Closing Notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional handover or variance note"
            />
            {todayClosing ? (
              <div className="space-y-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
                <div className="font-semibold">Day Closed ({todayClosing.date})</div>
                <div>Counted cash: {formatINR(todayClosing.actualCash)} · Variance: {formatINR(todayClosing.variance)}</div>
                <Button type="button" variant="secondary" size="sm" onClick={handleReopenDay}>
                  Reopen Day
                </Button>
              </div>
            ) : (
              <Button type="submit" className="w-full">
                Close Business Day
              </Button>
            )}
          </form>
        </Card>

        <Card className="p-5">
          <h2 className="mb-3 text-sm font-semibold">Closing History</h2>
          {closings.length === 0 ? (
            <p className="text-xs text-slate-500">No daily closing records saved yet.</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {closings.slice(0, 10).map((c) => (
                <div key={c.id} className="flex items-center justify-between py-3 text-xs">
                  <div>
                    <div className="font-semibold text-slate-900 dark:text-white">{c.date}</div>
                    <div className="text-slate-500">Closed by {c.closedBy}</div>
                    {c.notes && <div className="text-slate-400">{c.notes}</div>}
                  </div>
                  <div className="text-right">
                    <div className="font-semibold">Counted {formatINR(c.actualCash)}</div>
                    <Badge tone={c.variance === 0 ? 'green' : 'amber'}>
                      Var {formatINR(c.variance)}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
