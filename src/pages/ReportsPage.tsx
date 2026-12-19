import { Download } from 'lucide-react';
import { useStore } from '../lib/store';
import { buildCsv, downloadTextFile, formatINR, round2 } from '../lib/utils';
import { Button, Card, PageHeader } from '../components/ui';

export function ReportsPage() {
  const { state } = useStore();

  const totalSales = round2(state.sales.reduce((s, x) => s + x.totalAmount, 0));
  const totalCollected = round2(state.sales.reduce((s, x) => s + x.paidAmount, 0));
  const grossProfit = round2(
    state.sales.reduce(
      (sum, sale) =>
        sum +
        sale.items.reduce((iSum, item) => iSum + (item.unitPrice - item.unitCost) * item.qty, 0) -
        sale.discountAmount,
      0
    )
  );
  const totalExpenses = round2(state.expenses.reduce((s, e) => s + e.amount, 0));
  const operatingProfitEst = round2(grossProfit - totalExpenses);
  const receivables = round2(state.customers.reduce((s, c) => s + c.outstandingBalance, 0));
  const payables = round2(state.suppliers.reduce((s, sup) => s + sup.balanceDue, 0));
  const inventoryVal = round2(
    state.products.reduce((s, p) => s + (p.isCustomOrder ? 0 : p.stockQty * p.purchasePrice), 0)
  );

  const exportSalesCsv = () => {
    const csv = buildCsv(
      ['Invoice', 'Date', 'Customer', 'Subtotal', 'Discount', 'Tax', 'Total', 'Paid', 'Balance', 'Status'],
      state.sales.map((s) => [
        s.invoiceNumber, s.createdAt, s.customerName, s.subtotal, s.discountAmount, s.taxAmount, s.totalAmount, s.paidAmount, s.balanceAmount, s.status,
      ])
    );
    downloadTextFile('cornea-sales-report.csv', csv, 'text/csv;charset=utf-8');
  };

  const exportMovementsCsv = () => {
    const csv = buildCsv(
      ['Date', 'SKU', 'Product', 'Type', 'Previous Qty', 'Change', 'New Qty', 'Reason', 'Actor'],
      state.movements.map((m) => [
        m.createdAt, m.sku, m.productName, m.type, m.previousQty, m.changeQty, m.newQty, m.reason, m.actor,
      ])
    );
    downloadTextFile('cornea-stock-movements.csv', csv, 'text/csv;charset=utf-8');
  };

  return (
    <div>
      <PageHeader
        title="Reports"
        subtitle="Operational estimates computed from recorded transactions (not audited accounts)"
        action={
          <>
            <Button variant="secondary" size="sm" onClick={exportMovementsCsv}>
              <Download className="h-4 w-4" /> Stock CSV
            </Button>
            <Button size="sm" onClick={exportSalesCsv}>
              <Download className="h-4 w-4" /> Sales CSV
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: 'Total Sales Revenue', value: formatINR(totalSales) },
          { label: 'Cash/UPI/Card Collected', value: formatINR(totalCollected) },
          { label: 'Gross Profit (Est.)', value: formatINR(grossProfit) },
          { label: 'Operating Expenses', value: formatINR(totalExpenses) },
          { label: 'Est. Operating Profit', value: formatINR(operatingProfitEst) },
          { label: 'Customer Receivables', value: formatINR(receivables) },
          { label: 'Supplier Payables', value: formatINR(payables) },
          { label: 'Inventory Purchase Value', value: formatINR(inventoryVal) },
        ].map((item) => (
          <Card key={item.label} className="p-4">
            <div className="text-xs text-slate-500">{item.label}</div>
            <div className="mt-1.5 text-xl font-semibold tracking-tight">{item.value}</div>
          </Card>
        ))}
      </div>

      <Card className="mt-5 p-5">
        <h2 className="mb-3 text-sm font-semibold">Recent Inventory Movement Audit Log</h2>
        {state.movements.length === 0 ? (
          <p className="text-xs text-slate-500">No stock movements recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                <tr>
                  <th className="py-2 pr-3">Product</th>
                  <th className="py-2 pr-3">Type</th>
                  <th className="py-2 pr-3">Change</th>
                  <th className="py-2 pr-3">Reason</th>
                  <th className="py-2">Actor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {state.movements.slice(0, 15).map((m) => (
                  <tr key={m.id}>
                    <td className="py-2 pr-3 font-medium">{m.productName}</td>
                    <td className="py-2 pr-3 capitalize">{m.type.replace(/_/g, ' ')}</td>
                    <td className="py-2 pr-3 font-mono">{m.changeQty > 0 ? `+${m.changeQty}` : m.changeQty} ({m.previousQty} → {m.newQty})</td>
                    <td className="py-2 pr-3 text-slate-500">{m.reason}</td>
                    <td className="py-2">{m.actor}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
