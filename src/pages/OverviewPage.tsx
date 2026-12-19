import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingCart,
  ScanLine,
  Plus,
  ClipboardList,
  UserPlus,
  Truck,
  Receipt,
  AlertTriangle,
  Package,
  ArrowRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useStore } from '../lib/store';
import { useAccess } from '../lib/access';
import { formatINR, formatShortDate, isNearExpiry, isExpiredDate, isToday, round2 } from '../lib/utils';
import { Badge, Button, Card, PageHeader } from '../components/ui';

export function OverviewPage() {
  const { state, mode, setMode } = useStore();
  const { can } = useAccess();

  const metrics = useMemo(() => {
    const todaySales = state.sales.filter((s) => isToday(s.createdAt));
    const todayRevenue = round2(todaySales.reduce((s, x) => s + x.totalAmount, 0));
    const todayCollected = round2(todaySales.reduce((s, x) => s + x.paidAmount, 0));

    const monthRevenue = round2(state.sales.reduce((s, x) => s + x.totalAmount, 0));
    const grossProfit = round2(
      state.sales.reduce(
        (sum, sale) =>
          sum +
          sale.items.reduce(
            (iSum, item) => iSum + (item.unitPrice - item.unitCost) * item.qty,
            0
          ) -
          sale.discountAmount,
        0
      )
    );

    const pendingCustomerBalances = round2(
      state.customers.reduce((s, c) => s + c.outstandingBalance, 0)
    );
    const totalUnits = state.products.reduce((s, p) => s + (p.isCustomOrder ? 0 : p.stockQty), 0);
    const inventoryPurchaseValue = round2(
      state.products.reduce(
        (s, p) => s + (p.isCustomOrder ? 0 : p.stockQty * p.purchasePrice),
        0
      )
    );
    const lowStock = state.products.filter(
      (p) => !p.isCustomOrder && p.stockQty <= p.reorderLevel
    );
    const expiringLenses = state.products.filter(
      (p) => p.category === 'Contact lenses' && (isExpiredDate(p.expiryDate) || isNearExpiry(p.expiryDate))
    );
    const pendingOrders = state.orders.filter(
      (o) => !['delivered', 'cancelled'].includes(o.status)
    );
    const readyOrders = state.orders.filter((o) => o.status === 'ready');
    const overdueSuppliers = round2(
      state.suppliers.reduce((s, sup) => s + sup.balanceDue, 0)
    );

    // Category revenue chart
    const catMap = new Map<string, number>();
    for (const sale of state.sales) {
      for (const item of sale.items) {
        const prod = state.products.find((p) => p.id === item.productId);
        const cat = prod?.category ?? 'Other';
        catMap.set(cat, round2((catMap.get(cat) ?? 0) + item.lineTotal));
      }
    }
    const categoryData = Array.from(catMap.entries()).map(([name, revenue]) => ({
      name: name.replace('Spectacle ', '').replace('Prescription ', ''),
      revenue,
    }));

    return {
      todayRevenue,
      todayCollected,
      monthRevenue,
      grossProfit,
      pendingCustomerBalances,
      totalUnits,
      inventoryPurchaseValue,
      lowStock,
      expiringLenses,
      pendingOrders,
      readyOrders,
      overdueSuppliers,
      categoryData,
    };
  }, [state]);

  const kpis = [
    { label: "Today's Sales", value: formatINR(metrics.todayRevenue), sub: 'Billed today' },
    { label: 'Collected Today', value: formatINR(metrics.todayCollected), sub: 'Cash / UPI / Card' },
    { label: 'Pending Balances', value: formatINR(metrics.pendingCustomerBalances), sub: 'Customer dues' },
    { label: 'Total Revenue', value: formatINR(metrics.monthRevenue), sub: 'All recorded sales' },
    ...(can('margins.view')
      ? [{ label: 'Gross Profit (Est.)', value: formatINR(metrics.grossProfit), sub: 'Revenue minus COGS' }]
      : []),
    { label: 'Inventory Units', value: String(metrics.totalUnits), sub: formatINR(metrics.inventoryPurchaseValue) },
    { label: 'Pending Orders', value: String(metrics.pendingOrders.length), sub: `${metrics.readyOrders.length} ready for pickup` },
    { label: 'Supplier Payables', value: formatINR(metrics.overdueSuppliers), sub: `${metrics.lowStock.length} low-stock items` },
  ];

  const quickActions = [
    { to: '/pos', label: 'New Sale', icon: ShoppingCart },
    { to: '/barcodes', label: 'Barcodes', icon: ScanLine },
    { to: '/inventory', label: 'Add Product', icon: Plus },
    { to: '/orders', label: 'Optical Order', icon: ClipboardList },
    { to: '/customers', label: 'Add Customer', icon: UserPlus },
    { to: '/purchases', label: 'Receive Stock', icon: Truck },
    { to: '/expenses', label: 'Expense', icon: Receipt },
  ];

  return (
    <div>
      <PageHeader
        title="Overview"
        subtitle={`${state.settings.businessName} · Mysuru`}
        action={
          mode === 'live' && state.products.length === 0 ? (
            <Button variant="secondary" size="sm" onClick={() => setMode('demo')}>
              Explore Demo Mode
            </Button>
          ) : undefined
        }
      />

      {/* Quick Actions */}
      <div className="mb-5 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
        {quickActions.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white px-3 py-2.5 text-xs font-medium text-slate-700 transition-colors hover:border-optical-500/40 hover:bg-optical-50/40 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            <Icon className="h-4 w-4 text-optical-500" />
            <span className="truncate">{label}</span>
          </Link>
        ))}
      </div>

      {/* KPI Grid — 4 primary cards on mobile, full 8 on tablet/desktop */}
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {kpis.map((k, idx) => (
          <Card
            key={k.label}
            className={`p-4 ${idx >= 4 ? 'hidden sm:block' : ''}`}
          >
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {k.label}
            </div>
            <div className="mt-1.5 text-xl font-semibold tracking-tight tabular-nums text-slate-900 dark:text-white">
              {k.value}
            </div>
            <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              {k.sub}
            </div>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Category Revenue Chart */}
        <Card className="p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Revenue by Category
            </h2>
            <span className="text-xs text-slate-500">
              {mode === 'demo' ? 'From demo sales' : 'From live sales'}
            </span>
          </div>
          {metrics.categoryData.length === 0 ? (
            <div className="flex h-52 items-center justify-center rounded-xl bg-slate-50 text-sm text-slate-500 dark:bg-slate-800/40">
              Record a sale in Point of Sale to see revenue analytics.
            </div>
          ) : (
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={metrics.categoryData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(val: number) => formatINR(val)} />
                  <Bar
                    dataKey="revenue"
                    fill="#0066cc"
                    radius={[6, 6, 0, 0]}
                    barSize={44}
                    isAnimationActive={false}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        {/* Alerts */}
        <Card className="p-5">
          <h2 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">
            Store Alerts
          </h2>
          <div className="space-y-2.5">
            {state.products.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-3 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-800/40 dark:text-slate-300">
                No inventory added yet. Add your first spectacle frame in <strong>Inventory</strong> to start tracking stock and barcodes.
              </div>
            ) : metrics.lowStock.length === 0 && metrics.expiringLenses.length === 0 ? (
              <div className="rounded-xl bg-emerald-50 p-3 text-xs text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                All stock levels and contact lens expiries look healthy.
              </div>
            ) : (
              <>
                {metrics.lowStock.slice(0, 4).map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between rounded-xl border border-amber-200/70 bg-amber-50/70 p-2.5 text-xs dark:border-amber-900/50 dark:bg-amber-950/30"
                  >
                    <div className="min-w-0">
                      <div className="truncate font-medium text-slate-900 dark:text-white">
                        {p.name}
                      </div>
                      <div className="text-slate-500">SKU: {p.sku}</div>
                    </div>
                    <Badge tone="amber">Qty {p.stockQty}</Badge>
                  </div>
                ))}
                {metrics.expiringLenses.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center gap-2 rounded-xl border border-rose-200/70 bg-rose-50/70 p-2.5 text-xs text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-200"
                  >
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    <div className="min-w-0">
                      <div className="truncate font-medium">{p.name}</div>
                      <div>Expiry: {p.expiryDate}</div>
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        </Card>
      </div>

      {/* Recent Transactions & Active Orders */}
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold">Recent Invoices</h2>
            <Link to="/pos" className="inline-flex items-center gap-1 text-xs font-medium text-optical-500">
              Open POS <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {state.sales.length === 0 ? (
            <p className="text-xs text-slate-500">No invoices recorded yet.</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {state.sales.slice(0, 5).map((s) => (
                <div key={s.id} className="flex items-center justify-between py-2.5 text-sm">
                  <div>
                    <div className="font-medium text-slate-900 dark:text-white">
                      {s.invoiceNumber} · {s.customerName}
                    </div>
                    <div className="text-xs text-slate-500">{formatShortDate(s.createdAt)}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold">{formatINR(s.totalAmount)}</div>
                    <Badge tone={s.balanceAmount > 0 ? 'amber' : 'green'}>
                      {s.balanceAmount > 0 ? `Due ${formatINR(s.balanceAmount)}` : 'Paid'}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold">Active Optical Orders</h2>
            <Link to="/orders" className="inline-flex items-center gap-1 text-xs font-medium text-optical-500">
              View Board <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {metrics.pendingOrders.length === 0 ? (
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Package className="h-4 w-4" /> No pending optical orders.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {metrics.pendingOrders.slice(0, 5).map((o) => (
                <div key={o.id} className="flex items-center justify-between py-2.5 text-sm">
                  <div>
                    <div className="font-medium text-slate-900 dark:text-white">
                      {o.orderNumber} · {o.customerName}
                    </div>
                    <div className="text-xs text-slate-500">{o.frameName}</div>
                  </div>
                  <Badge tone={o.status === 'ready' ? 'green' : 'blue'}>
                    {o.status.replace(/_/g, ' ')}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
