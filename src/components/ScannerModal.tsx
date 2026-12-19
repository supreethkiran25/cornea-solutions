import { useEffect, useRef, useState } from 'react';
import { BrowserMultiFormatReader } from '@zxing/browser';
import { Camera, Search, X, AlertCircle, Package } from 'lucide-react';
import { useStore } from '../lib/store';
import { Product } from '../lib/types';
import { formatINR } from '../lib/utils';
import { Badge, Button } from './ui';

export function ScannerModal({
  open,
  onClose,
  onSelectProduct,
  title = 'Scan Barcode',
}: {
  open: boolean;
  onClose: () => void;
  onSelectProduct?: (product: Product) => void;
  title?: string;
}) {
  const { state } = useStore();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [manualCode, setManualCode] = useState('');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [matched, setMatched] = useState<Product | null>(null);
  const [notFoundCode, setNotFoundCode] = useState('');
  const readerRef = useRef<BrowserMultiFormatReader | null>(null);

  const lookupCode = (raw: string) => {
    const code = raw.trim();
    if (!code) return;
    const found = state.products.find(
      (p) =>
        p.barcode.toLowerCase() === code.toLowerCase() ||
        p.sku.toLowerCase() === code.toLowerCase()
    );
    if (found) {
      setMatched(found);
      setNotFoundCode('');
    } else {
      setMatched(null);
      setNotFoundCode(code);
    }
  };

  useEffect(() => {
    if (!open || !cameraActive || !videoRef.current) return;
    const reader = new BrowserMultiFormatReader();
    readerRef.current = reader;
    let cancelled = false;

    reader
      .decodeFromConstraints(
        { video: { facingMode: { ideal: 'environment' } } },
        videoRef.current,
        (result) => {
          if (cancelled || !result) return;
          const text = result.getText();
          lookupCode(text);
          setCameraActive(false);
        }
      )
      .catch(() => {
        if (!cancelled) {
          setCameraError(
            'Camera access unavailable. Use a USB/Bluetooth scanner or enter the barcode manually below.'
          );
          setCameraActive(false);
        }
      });

    return () => {
      cancelled = true;
      try {
        const stream = videoRef.current?.srcObject as MediaStream | null;
        stream?.getTracks().forEach((t) => t.stop());
      } catch {
        // ignore cleanup errors
      }
    };
  }, [open, cameraActive]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 p-3 backdrop-blur-[2px] sm:items-center">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">{title}</h2>
            <p className="text-xs text-slate-500">Camera, USB/Bluetooth wedge, or manual entry</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Close scanner"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Manual / Wedge input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            lookupCode(manualCode);
          }}
          className="mb-3 flex gap-2"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              autoFocus
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              placeholder="Scan or type SKU / barcode..."
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm focus:border-optical-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <Button type="submit" size="md">
            Lookup
          </Button>
        </form>

        {/* Camera toggle */}
        {!cameraActive ? (
          <Button
            variant="secondary"
            className="w-full"
            onClick={() => {
              setCameraError('');
              setCameraActive(true);
            }}
          >
            <Camera className="h-4 w-4" />
            Open Rear Camera Scanner
          </Button>
        ) : (
          <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-black">
            <video ref={videoRef} className="h-52 w-full object-cover" />
            <div className="pointer-events-none absolute inset-x-8 top-1/2 h-0.5 -translate-y-1/2 bg-optical-500/90 shadow-[0_0_8px_#0066cc]" />
            <button
              onClick={() => setCameraActive(false)}
              className="absolute right-2 top-2 rounded-lg bg-black/60 px-2.5 py-1 text-xs font-medium text-white"
            >
              Stop
            </button>
          </div>
        )}

        {cameraError && (
          <div className="mt-3 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-xs text-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{cameraError}</span>
          </div>
        )}

        {notFoundCode && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
            No product found matching <strong>{notFoundCode}</strong>.
          </div>
        )}

        {matched && (
          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-700 dark:bg-slate-800/60">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-optical-500 shadow-sm dark:bg-slate-900">
                  <Package className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">
                    {matched.name}
                  </div>
                  <div className="text-xs text-slate-500">
                    {matched.brand} · {matched.colour} · {matched.sku}
                  </div>
                </div>
              </div>
              <Badge tone={matched.stockQty > 0 ? 'green' : 'rose'}>
                {matched.isCustomOrder ? 'Custom' : `Stock: ${matched.stockQty}`}
              </Badge>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-slate-200/80 pt-3 dark:border-slate-700">
              <div>
                <div className="text-xs text-slate-500">Rack {matched.rackLocation || '—'}</div>
                <div className="text-base font-semibold text-slate-900 dark:text-white">
                  {formatINR(matched.sellingPrice)}
                </div>
              </div>
              {onSelectProduct && (
                <Button
                  size="sm"
                  onClick={() => {
                    onSelectProduct(matched);
                    setMatched(null);
                    setManualCode('');
                    onClose();
                  }}
                >
                  Use Product
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
