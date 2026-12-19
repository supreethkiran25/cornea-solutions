import { useEffect, useRef } from 'react';
import JsBarcode from 'jsbarcode';

export function BarcodeSvg({
  value,
  height = 46,
  width = 1.6,
  displayValue = true,
  className,
}: {
  value: string;
  height?: number;
  width?: number;
  displayValue?: boolean;
  className?: string;
}) {
  const ref = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (!ref.current || !value) return;
    try {
      JsBarcode(ref.current, value, {
        format: 'CODE128',
        height,
        width,
        displayValue,
        fontSize: 11,
        margin: 8,
        background: '#ffffff',
        lineColor: '#0f172a',
      });
    } catch {
      // ignore invalid barcode string while typing
    }
  }, [value, height, width, displayValue]);

  return <svg ref={ref} className={`h-auto max-w-full ${className ?? ''}`} aria-label={`Barcode ${value}`} />;
}
