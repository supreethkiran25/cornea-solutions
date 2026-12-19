import { useMemo, useState } from 'react';
import { Plus, Search, Download, Package, SlidersHorizontal, X } from 'lucide-react';
import { useStore } from '../lib/store';
import { useAccess } from '../lib/access';
import { FrameShape, FrameType, Product, ProductCategory } from '../lib/types';
import { buildCsv, downloadTextFile, formatINR, isExpiredDate, isNearExpiry } from '../lib/utils';
import { Badge, Button, Card, EmptyState, Input, PageHeader, Select } from '../components/ui';

const CATEGORIES: ProductCategory[] = [
  'Spectacle frames',
  'Sunglasses',
  'Prescription lenses',
  'Contact lenses',
  'Reading glasses',
  'Eyewear accessories',
];

const FRAME_TYPES: FrameType[] = ['Full rim', 'Half rim', 'Rimless', 'N/A'];
const FRAME_SHAPES: FrameShape[] = ['Round', 'Rectangle', 'Square', 'Aviator', 'Cat-eye', 'Wayfarer', 'Other', 'N/A'];

export function InventoryPage() {
  const { state, addProduct, adjustStock } = useStore();
  const { can } = useAccess();
  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState<string>('ALL');
  const [showAdd, setShowAdd] = useState(false);
  const [adjustTarget, setAdjustTarget] = useState<Product | null>(null);
  const [adjustDelta, setAdjustDelta] = useState('0');
  const [adjustReason, setAdjustReason] = useState('Stock count adjustment');

  // Form state
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [modelNumber, setModelNumber] = useState('');
  const [category, setCategory] = useState<ProductCategory>('Spectacle frames');
  const [frameType, setFrameType] = useState<FrameType>('Full rim');
  const [frameShape, setFrameShape] = useState<FrameShape>('Rectangle');
  const [frameMaterial, setFrameMaterial] = useState('Acetate');
  const [colour, setColour] = useState('Black');
  const [purchasePrice, setPurchasePrice] = useState('0');
  const [mrp, setMrp] = useState('0');
  const [sellingPrice, setSellingPrice] = useState('0');
  const [stockQty, setStockQty] = useState('1');
  const [reorderLevel, setReorderLevel] = useState('2');
  const [rackLocation, setRackLocation] = useState('A-01');
  const [isCustomOrder, setIsCustomOrder] = useState(false);
  const [expiryDate, setExpiryDate] = useState('');
  const [batchNumber, setBatchNumber] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.products.filter((p) => {
      if (catFilter !== 'ALL' && p.category !== catFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.barcode.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.colour.toLowerCase().includes(q)
      );
    });
  }, [state.products, query, catFilter]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addProduct({
      name: name.trim(),
      brand: brand.trim() || 'Generic',
      modelNumber: modelNumber.trim(),
      category,
      frameType,
      frameShape,
      frameMaterial,
      colour: colour.trim() || 'Standard',
      purchasePrice: Number(purchasePrice) || 0,
      mrp: Number(mrp) || 0,
      sellingPrice: Number(sellingPrice) || 0,
      stockQty: isCustomOrder ? 0 : Math.max(0, Number(stockQty) || 0),
      reorderLevel: Math.max(0, Number(reorderLevel) || 0),
      rackLocation: rackLocation.trim(),
      warrantyMonths: 6,
      isCustomOrder,
      expiryDate: category === 'Contact lenses' ? expiryDate : undefined,
      batchNumber: category === 'Contact lenses' ? batchNumber : undefined,
    });
    setName('');
    setBrand('');
    setModelNumber('');
    setPurchasePrice('0');
    setMrp('0');
    setSellingPrice('0');
    setStockQty('1');
    setShowAdd(false);
  };

  const handleExportCsv = () => {
    const includeCost = can('costs.view');
    const headers = includeCost
      ? ['SKU', 'Barcode', 'Name', 'Brand', 'Category', 'Colour', 'Purchase Price', 'MRP', 'Selling Price', 'Stock', 'Reserved', 'Rack']
      : ['SKU', 'Barcode', 'Name', 'Brand', 'Category', 'Colour', 'MRP', 'Selling Price', 'Stock', 'Reserved', 'Rack'];
    const csv = buildCsv(
      headers,
      state.products.map((p) =>
        includeCost
          ? [p.sku, p.barcode, p.name, p.brand, p.category, p.colour, p.purchasePrice, p.mrp, p.sellingPrice, p.stockQty, p.reservedQty, p.rackLocation]
          : [p.sku, p.barcode, p.name, p.brand, p.category, p.colour, p.mrp, p.sellingPrice, p.stockQty, p.reservedQty, p.rackLocation]
      )
    );
    downloadTextFile('cornea-inventory.csv', csv, 'text/csv;charset=utf-8');
  };

  return (
    <div>
      <PageHeader
        title="Inventory"
        subtitle={`${state.products.length} product variants tracked`}
        action={
          <>
            <Button variant="secondary" size="sm" onClick={handleExportCsv}>
              <Download className="h-4 w-4" /> Export CSV
            </Button>
            {can('inventory.create') && (
              <Button size="sm" onClick={() => setShowAdd(true)}>
                <Plus className="h-4 w-4" /> Add Product
              </Button>
            )}
          </>
        }
      />

      {/* Search & Category Filter */}
      <div className="mb-4 flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, SKU, barcode, brand, colour..."
            className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm focus:border-optical-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
        >
          <option value="ALL">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Package className="h-6 w-6" />}
          title="No products in inventory"
          description="Add your first spectacle frame, lens, or sunglass variant to automatically generate its internal SKU and Code 128 barcode."
          action={
            <Button onClick={() => setShowAdd(true)}>
              <Plus className="h-4 w-4" /> Add First Product
            </Button>
          }
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">SKU / Barcode</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((p) => {
                  const expired = isExpiredDate(p.expiryDate);
                  const near = isNearExpiry(p.expiryDate);
                  return (
                    <tr key={p.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-900 dark:text-white">{p.name}</div>
                        <div className="text-xs text-slate-500">
                          {p.brand} · {p.colour} · Rack {p.rackLocation || '—'}
                        </div>
                        {p.expiryDate && (
                          <div className="mt-1">
                            <Badge tone={expired ? 'rose' : near ? 'amber' : 'neutral'}>
                              {expired ? 'Expired ' : 'Exp '} {p.expiryDate}
                            </Badge>
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-600 dark:text-slate-300">
                        {p.sku}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                        {p.category}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium">{formatINR(p.sellingPrice)}</div>
                        {can('costs.view') && (
                          <div className="text-[11px] text-slate-500">Cost {formatINR(p.purchasePrice)}</div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {p.isCustomOrder ? (
                          <Badge tone="blue">Lab Custom</Badge>
                        ) : (
                          <div className="flex flex-col gap-1">
                            <Badge tone={p.stockQty <= p.reorderLevel ? 'amber' : 'green'}>
                              {p.stockQty} in stock
                            </Badge>
                            {p.reservedQty > 0 && (
                              <span className="text-[11px] text-slate-500">
                                {p.reservedQty} reserved
                              </span>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {!p.isCustomOrder && can('stock.adjust') && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setAdjustTarget(p);
                              setAdjustDelta('0');
                            }}
                          >
                            <SlidersHorizontal className="h-3.5 w-3.5" /> Adjust
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Add Product Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3">
          <form
            onSubmit={handleAdd}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-5 shadow-xl dark:bg-slate-900"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold">Add Product Variant</h2>
              <button type="button" onClick={() => setShowAdd(false)} className="rounded-lg p-1 hover:bg-slate-100 dark:hover:bg-slate-800">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Input label="Product Name *" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Classic Acetate Frame" />
              <Input label="Brand" value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="e.g. Cornea Select" />
              <Select label="Category" value={category} onChange={(e) => setCategory(e.target.value as ProductCategory)}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </Select>
              <Input label="Colour" value={colour} onChange={(e) => setColour(e.target.value)} placeholder="Matte Black" />
              <Select label="Frame Type" value={frameType} onChange={(e) => setFrameType(e.target.value as FrameType)}>
                {FRAME_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </Select>
              <Select label="Frame Shape" value={frameShape} onChange={(e) => setFrameShape(e.target.value as FrameShape)}>
                {FRAME_SHAPES.map((s) => <option key={s} value={s}>{s}</option>)}
              </Select>
              <Input label="Model Number" value={modelNumber} onChange={(e) => setModelNumber(e.target.value)} />
              <Input label="Material" value={frameMaterial} onChange={(e) => setFrameMaterial(e.target.value)} />
              <Input label="Purchase Price (₹)" type="number" min="0" value={purchasePrice} onChange={(e) => setPurchasePrice(e.target.value)} />
              <Input label="MRP (₹)" type="number" min="0" value={mrp} onChange={(e) => setMrp(e.target.value)} />
              <Input label="Selling Price (₹) *" type="number" min="0" required value={sellingPrice} onChange={(e) => setSellingPrice(e.target.value)} />
              <Input label="Rack / Shelf Location" value={rackLocation} onChange={(e) => setRackLocation(e.target.value)} />
              {!isCustomOrder && (
                <>
                  <Input label="Opening Stock Qty" type="number" min="0" value={stockQty} onChange={(e) => setStockQty(e.target.value)} />
                  <Input label="Reorder Level" type="number" min="0" value={reorderLevel} onChange={(e) => setReorderLevel(e.target.value)} />
                </>
              )}
              {category === 'Contact lenses' && (
                <>
                  <Input label="Batch Number" value={batchNumber} onChange={(e) => setBatchNumber(e.target.value)} />
                  <Input label="Expiry Date" type="date" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} />
                </>
              )}
            </div>
            <label className="mt-3 flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
              <input type="checkbox" checked={isCustomOrder} onChange={(e) => setIsCustomOrder(e.target.checked)} />
              Custom laboratory-ordered item (do not track physical stock)
            </label>
            <div className="mt-5 flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setShowAdd(false)}>Cancel</Button>
              <Button type="submit">Save & Generate SKU</Button>
            </div>
          </form>
        </div>
      )}

      {/* Stock Adjustment Modal */}
      {adjustTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3">
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl dark:bg-slate-900">
            <h3 className="text-base font-semibold">Adjust Stock</h3>
            <p className="mt-0.5 text-xs text-slate-500">
              {adjustTarget.name} (Current: {adjustTarget.stockQty})
            </p>
            <div className="mt-4 space-y-3">
              <Input
                label="Quantity Change (+ to add, - to deduct)"
                type="number"
                value={adjustDelta}
                onChange={(e) => setAdjustDelta(e.target.value)}
              />
              <Input
                label="Audit Reason *"
                value={adjustReason}
                onChange={(e) => setAdjustReason(e.target.value)}
              />
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setAdjustTarget(null)}>Cancel</Button>
              <Button
                onClick={() => {
                  const delta = Number(adjustDelta) || 0;
                  if (delta !== 0) {
                    const res = adjustStock(adjustTarget.id, delta, 'adjustment', adjustReason);
                    if (!res.ok) alert(res.error);
                  }
                  setAdjustTarget(null);
                }}
              >
                Record Movement
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
