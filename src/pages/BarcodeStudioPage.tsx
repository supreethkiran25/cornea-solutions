import { useState } from 'react';
import { Printer, Barcode as BarcodeIcon, FileDown } from 'lucide-react';
import { jsPDF } from 'jspdf';
import { useStore } from '../lib/store';
import { formatINR } from '../lib/utils';
import { BarcodeSvg } from '../components/BarcodeSvg';
import { Button, Card, EmptyState, PageHeader, Select } from '../components/ui';

type LabelPreset = '50x25' | '40x20-tag' | 'a4-3col';

export function BarcodeStudioPage() {
  const { state } = useStore();
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    state.products.slice(0, 6).map((p) => p.id)
  );
  const [copies, setCopies] = useState(1);
  const [preset, setPreset] = useState<LabelPreset>('50x25');
  const [showBrand, setShowBrand] = useState(true);
  const [showPrice, setShowPrice] = useState(true);
  const [showSku, setShowSku] = useState(true);

  const toggle = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const selectAll = () => {
    setSelectedIds(
      selectedIds.length === state.products.length
        ? []
        : state.products.map((p) => p.id)
    );
  };

  const selectedProducts = state.products.filter((p) => selectedIds.includes(p.id));
  const labels = selectedProducts.flatMap((p) =>
    Array.from({ length: copies }, (_, i) => ({ p, key: `${p.id}_${i}` }))
  );

  const handleExportPdf = () => {
    if (labels.length === 0) return;
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const cols = 3;
    const cellW = 62;
    const cellH = 30;
    const marginX = 12;
    const marginY = 14;

    labels.forEach(({ p }, idx) => {
      const perPage = cols * 8;
      if (idx > 0 && idx % perPage === 0) doc.addPage();
      const pageIdx = idx % perPage;
      const col = pageIdx % cols;
      const row = Math.floor(pageIdx / cols);
      const x = marginX + col * cellW;
      const y = marginY + row * cellH;

      doc.setDrawColor(200, 206, 214);
      doc.rect(x, y, cellW - 4, cellH - 4);
      doc.setFontSize(7);
      doc.setTextColor(15, 23, 42);
      doc.text(state.settings.businessName.toUpperCase(), x + 3, y + 5);
      doc.setFontSize(8);
      doc.text(p.name.slice(0, 26), x + 3, y + 10);
      if (showBrand) {
        doc.setFontSize(6.5);
        doc.setTextColor(100, 116, 139);
        doc.text(`${p.brand} · ${p.colour}`.slice(0, 32), x + 3, y + 14);
      }
      doc.setFontSize(9);
      doc.setTextColor(15, 23, 42);
      if (showSku) doc.text(p.sku, x + 3, y + 19.5);
      if (showPrice) doc.text(`Rs. ${p.sellingPrice}`, x + 3, y + 24);
    });

    doc.save(`cornea-barcode-sheet-${preset}.pdf`);
  };

  const gridClass =
    preset === 'a4-3col'
      ? 'grid grid-cols-1 gap-3 sm:grid-cols-3'
      : preset === '40x20-tag'
      ? 'grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-4'
      : 'grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3';

  return (
    <div>
      <PageHeader
        title="Barcode Studio"
        subtitle="Generate, customize, and export Code 128 internal labels"
        action={
          <>
            <Button
              variant="secondary"
              size="sm"
              onClick={handleExportPdf}
              disabled={labels.length === 0}
            >
              <FileDown className="h-4 w-4" /> Export PDF
            </Button>
            <Button size="sm" onClick={() => window.print()} disabled={labels.length === 0}>
              <Printer className="h-4 w-4" /> Print Labels ({labels.length})
            </Button>
          </>
        }
      />

      {state.products.length === 0 ? (
        <EmptyState
          icon={<BarcodeIcon className="h-6 w-6" />}
          title="No products to label yet"
          description="Add products in Inventory to generate printable Code 128 barcodes."
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="no-print space-y-4 p-4">
            <div className="space-y-3 border-b border-slate-100 pb-3 dark:border-slate-800">
              <Select
                label="Label Preset"
                value={preset}
                onChange={(e) => setPreset(e.target.value as LabelPreset)}
              >
                <option value="50x25">50 × 25 mm Thermal Sticker</option>
                <option value="40x20-tag">40 × 20 mm Frame Hanging Tag</option>
                <option value="a4-3col">A4 Sheet (3 Columns)</option>
              </Select>
              <div className="flex flex-wrap gap-3 text-xs text-slate-600 dark:text-slate-300">
                <label className="flex items-center gap-1.5">
                  <input type="checkbox" checked={showBrand} onChange={(e) => setShowBrand(e.target.checked)} />
                  Brand
                </label>
                <label className="flex items-center gap-1.5">
                  <input type="checkbox" checked={showPrice} onChange={(e) => setShowPrice(e.target.checked)} />
                  Price
                </label>
                <label className="flex items-center gap-1.5">
                  <input type="checkbox" checked={showSku} onChange={(e) => setShowSku(e.target.checked)} />
                  SKU Text
                </label>
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <button
                  onClick={selectAll}
                  className="text-xs font-medium text-optical-500 hover:underline"
                >
                  {selectedIds.length === state.products.length ? 'Clear All' : 'Select All'}
                </button>
                <div className="flex items-center gap-1.5 text-xs">
                  <span>Copies:</span>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={copies}
                    onChange={(e) => setCopies(Math.max(1, Number(e.target.value) || 1))}
                    className="h-7 w-14 rounded-lg border border-slate-200 px-2 text-center dark:border-slate-700 dark:bg-slate-950"
                  />
                </div>
              </div>
              <div className="max-h-[380px] space-y-1.5 overflow-y-auto">
                {state.products.map((p) => (
                  <label
                    key={p.id}
                    className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-100 p-2.5 text-xs hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50"
                  >
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(p.id)}
                      onChange={() => toggle(p.id)}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-medium text-slate-900 dark:text-white">{p.name}</div>
                      <div className="font-mono text-[11px] text-slate-500">{p.sku}</div>
                    </div>
                    <span className="font-medium">{formatINR(p.sellingPrice)}</span>
                  </label>
                ))}
              </div>
            </div>
          </Card>

          <Card className="p-5 lg:col-span-2">
            <div className="no-print mb-3 text-xs text-slate-500">
              Preset: <strong>{preset}</strong> — quiet zones preserved for camera & laser scanners.
            </div>
            <div className={gridClass}>
              {labels.map(({ p, key }) => (
                <div
                  key={key}
                  className="flex flex-col items-center rounded-xl border border-dashed border-slate-300 bg-white p-3 text-center text-slate-900"
                >
                  {preset === '40x20-tag' && (
                    <div className="mb-1 h-2 w-2 rounded-full border border-slate-400" title="Tag punch hole" />
                  )}
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-600">
                    {state.settings.businessName}
                  </div>
                  <div className="mt-0.5 line-clamp-1 text-xs font-semibold">{p.name}</div>
                  {showBrand && (
                    <div className="text-[10px] text-slate-500">
                      {p.brand} · {p.colour}
                    </div>
                  )}
                  <BarcodeSvg
                    value={p.barcode}
                    height={preset === '40x20-tag' ? 32 : 40}
                    width={preset === '40x20-tag' ? 1.15 : 1.35}
                    displayValue={showSku}
                  />
                  {showPrice && (
                    <div className="mt-0.5 text-xs font-bold">{formatINR(p.sellingPrice)}</div>
                  )}
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
