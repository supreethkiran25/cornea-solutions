import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, ScanLine, Trash2, Plus, Minus, Printer, CheckCircle2 } from 'lucide-react';
import { useStore } from '../lib/store';
import { PaymentMethod, Product, Sale, SaleItem } from '../lib/types';
import { formatINR, isExpiredDate, round2 } from '../lib/utils';
import { Badge, Button, Card, Input, PageHeader, Select } from '../components/ui';
import { ScannerModal } from '../components/ScannerModal';

export function PosPage() {
  const { state, commitSale } = useStore();
  const [params] = useSearchParams();
  const [query, setQuery] = useState('');
  const [scanOpen, setScanOpen] = useState(false);
  const [cart, setCart] = useState<SaleItem[]>([]);
  const [customerId, setCustomerId] = useState('');
  const [customerName, setCustomerName] = useState('Walk-in Customer');
  const [discount, setDiscount] = useState('0');
  const [method, setMethod] = useState<PaymentMethod>('upi');
  const [paidInput, setPaidInput] = useState('');
  const [error, setError] = useState('');
  const [lastSale, setLastSale] = useState<Sale | null>(null);

  const addProductToCart = (p: Product) => {
    setError('');
    if (p.category === 'Contact lenses' && isExpiredDate(p.expiryDate)) {
      setError(`Cannot sell expired contact lens batch (${p.expiryDate}).`);
      return;
    }
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.productId === p.id);
      if (idx >= 0) {
        const next = [...prev];
        const qty = next[idx].qty + 1;
        if (!p.isCustomOrder && qty > p.stockQty) {
          setError(`Only ${p.stockQty} available for ${p.name}.`);
          return prev;
        }
        next[idx] = { ...next[idx], qty, lineTotal: round2(qty * next[idx].unitPrice) };
        return next;
      }
      if (!p.isCustomOrder && p.stockQty <= 0) {
        setError(`${p.name} is out of stock.`);
        return prev;
      }
      return [
        ...prev,
        {
          productId: p.id,
          description: p.name,
          sku: p.sku,
          qty: 1,
          unitPrice: p.sellingPrice,
          unitCost: p.purchasePrice,
          lineTotal: p.sellingPrice,
        },
      ];
    });
  };

  useEffect(() => {
    const sku = params.get('sku');
    if (!sku) return;
    const found = state.products.find((p) => p.sku.toLowerCase() === sku.toLowerCase());
    if (found) addProductToCart(found);
  }, [params]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.products.filter((p) => {
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.barcode.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q)
      );
    });
  }, [state.products, query]);

  const subtotal = round2(cart.reduce((s, i) => s + i.lineTotal, 0));
  const discountVal = Math.max(0, Number(discount) || 0);
  const taxVal = state.settings.taxEnabled
    ? round2((Math.max(0, subtotal - discountVal) * state.settings.defaultTaxRate) / 100)
    : 0;
  const total = round2(Math.max(0, subtotal - discountVal + taxVal));
  const paidVal = paidInput === '' ? total : Math.max(0, Number(paidInput) || 0);

  const handleCheckout = () => {
    setError('');
    const selectedCus = state.customers.find((c) => c.id === customerId);
    const res = commitSale({
      customerId: customerId || undefined,
      customerName: selectedCus ? selectedCus.name : customerName,
      items: cart,
      discountAmount: discountVal,
      taxAmount: taxVal,
      payments: paidVal > 0 ? [{ method, amount: Math.min(paidVal, total) }] : [],
    });
    if (!res.ok || !res.sale) {
      setError(res.error || 'Could not complete sale.');
      return;
    }
    setLastSale(res.sale);
    setCart([]);
    setDiscount('0');
    setPaidInput('');
  };

  return (
    <div>
      <PageHeader
        title="Point of Sale"
        subtitle="Fast billing with barcode lookup and atomic stock deduction"
        action={
          <Button variant="secondary" size="sm" onClick={() => setScanOpen(true)}>
            <ScanLine className="h-4 w-4 text-optical-500" /> Scan Barcode
          </Button>
        }
      />

      {error && (
        <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
          {error}
        </div>
      )}

      {lastSale && (
        <Card className="mb-5 border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900 dark:bg-emerald-950/30">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              <div>
                <div className="text-sm font-semibold text-emerald-900 dark:text-emerald-200">
                  Invoice {lastSale.invoiceNumber} Saved
                </div>
                <div className="text-xs text-emerald-700 dark:text-emerald-300">
                  {lastSale.customerName} · Total {formatINR(lastSale.totalAmount)} · Paid {formatINR(lastSale.paidAmount)}
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="secondary" onClick={() => window.print()}>
                <Printer className="h-4 w-4" /> Print Bill
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setLastSale(null)}>
                Dismiss
              </Button>
            </div>
          </div>
        </Card>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Product picker */}
        <div className="lg:col-span-2">
          <div className="relative mb-3">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products or scan SKU..."
              className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm focus:border-optical-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900"
            />
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((p) => {
              const expired = p.category === 'Contact lenses' && isExpiredDate(p.expiryDate);
              return (
                <button
                  key={p.id}
                  onClick={() => addProductToCart(p)}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-3.5 text-left transition-colors hover:border-optical-500/60 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div>
                    <div className="line-clamp-1 text-sm font-semibold text-slate-900 dark:text-white">
                      {p.name}
                    </div>
                    <div className="text-xs text-slate-500">
                      {p.brand} · {p.colour}
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-sm font-semibold text-optical-600 dark:text-blue-300">
                      {formatINR(p.sellingPrice)}
                    </span>
                    <Badge tone={expired ? 'rose' : p.isCustomOrder ? 'blue' : p.stockQty > 0 ? 'green' : 'rose'}>
                      {expired ? 'Expired' : p.isCustomOrder ? 'Custom' : `Qty ${p.stockQty}`}
                    </Badge>
                  </div>
                </button>
              );
            })}
          </div>
          {filtered.length === 0 && (
            <Card className="p-8 text-center text-sm text-slate-500">
              No matching products. Add stock in Inventory or switch to Demo Mode.
            </Card>
          )}
        </div>

        {/* Cart & Payment */}
        <Card className="flex flex-col p-4">
          <h2 className="mb-3 text-sm font-semibold">Current Bill</h2>

          <div className="space-y-2.5">
            <Select
              label="Customer"
              value={customerId}
              onChange={(e) => {
                setCustomerId(e.target.value);
                const c = state.customers.find((x) => x.id === e.target.value);
                if (c) setCustomerName(c.name);
                else setCustomerName('Walk-in Customer');
              }}
            >
              <option value="">Walk-in Customer</option>
              {state.customers.map((c) => (
                <option key={c.id} value={c.id}>{c.name} ({c.phone})</option>
              ))}
            </Select>
          </div>

          <div className="my-4 max-h-60 flex-1 space-y-2 overflow-y-auto border-y border-slate-100 py-3 dark:border-slate-800">
            {cart.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-400">
                Tap a product or scan a barcode to add items.
              </p>
            ) : (
              cart.map((item, idx) => (
                <div key={item.productId || idx} className="flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium text-slate-900 dark:text-white">{item.description}</div>
                    <div className="text-slate-500">{formatINR(item.unitPrice)} each</div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() =>
                        setCart((prev) =>
                          prev
                            .map((x, i) =>
                              i === idx ? { ...x, qty: x.qty - 1, lineTotal: round2((x.qty - 1) * x.unitPrice) } : x
                            )
                            .filter((x) => x.qty > 0)
                        )
                      }
                      className="rounded border p-1 dark:border-slate-700"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-5 text-center font-medium">{item.qty}</span>
                    <button
                      onClick={() => {
                        const prod = state.products.find((p) => p.id === item.productId);
                        if (prod) addProductToCart(prod);
                      }}
                      className="rounded border p-1 dark:border-slate-700"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                    <button
                      onClick={() => setCart((prev) => prev.filter((_, i) => i !== idx))}
                      className="ml-1 text-rose-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="space-y-2.5 text-sm">
            <div className="flex justify-between text-xs text-slate-500">
              <span>Subtotal</span>
              <span>{formatINR(subtotal)}</span>
            </div>
            <Input
              label="Discount (₹)"
              type="number"
              min="0"
              value={discount}
              onChange={(e) => setDiscount(e.target.value)}
            />
            {state.settings.taxEnabled && (
              <div className="flex justify-between text-xs text-slate-500">
                <span>Tax ({state.settings.defaultTaxRate}%)</span>
                <span>{formatINR(taxVal)}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-slate-100 pt-2 text-base font-semibold dark:border-slate-800">
              <span>Total</span>
              <span>{formatINR(total)}</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Select label="Payment Method" value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)}>
                <option value="cash">Cash</option>
                <option value="upi">UPI</option>
                <option value="debit_card">Debit Card</option>
                <option value="credit_card">Credit Card</option>
                <option value="bank_transfer">Bank Transfer</option>
              </Select>
              <Input
                label="Paid Now (₹)"
                type="number"
                min="0"
                placeholder={String(total)}
                value={paidInput}
                onChange={(e) => setPaidInput(e.target.value)}
              />
            </div>
            <Button className="mt-2 w-full" size="lg" disabled={cart.length === 0} onClick={handleCheckout}>
              Complete Sale · {formatINR(total)}
            </Button>
          </div>
        </Card>
      </div>

      <ScannerModal open={scanOpen} onClose={() => setScanOpen(false)} onSelectProduct={addProductToCart} />
    </div>
  );
}
