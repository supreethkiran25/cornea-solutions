import { describe, it, expect } from 'vitest';
import { generateInternalSku } from '../utils';
import { Product } from '../types';

describe('Performance Benchmark (5,000 product variants)', () => {
  it('generates and searches 5,000 unique product SKUs under 250ms', () => {
    const startGen = performance.now();
    const products: Product[] = Array.from({ length: 5000 }, (_, i) => {
      const sku = generateInternalSku('Spectacle frames', i + 1);
      return {
        id: `prd_${i}`,
        name: `Optical Frame Model ${i + 1}`,
        sku,
        barcode: sku,
        brand: i % 5 === 0 ? 'Cornea Select' : 'Urban Optics',
        modelNumber: `MD-${i + 1}`,
        category: 'Spectacle frames',
        frameType: 'Full rim',
        frameShape: 'Rectangle',
        frameMaterial: 'Acetate',
        colour: i % 2 === 0 ? 'Matte Black' : 'Tortoise',
        purchasePrice: 600,
        mrp: 1999,
        sellingPrice: 1499,
        stockQty: 4,
        reservedQty: 0,
        reorderLevel: 2,
        rackLocation: `A-${(i % 20) + 1}`,
        warrantyMonths: 6,
        createdAt: new Date().toISOString(),
      };
    });
    const genMs = performance.now() - startGen;

    const uniqueSkus = new Set(products.map((p) => p.sku));
    expect(uniqueSkus.size).toBe(5000);

    const startSearch = performance.now();
    const match = products.find((p) => p.barcode === 'CS-FRM-004999');
    const filtered = products.filter(
      (p) => p.brand === 'Cornea Select' && p.colour === 'Matte Black'
    );
    const searchMs = performance.now() - startSearch;

    console.log(
      `[BENCHMARK] 5,000 products generated in ${genMs.toFixed(2)}ms | barcode lookup + filter in ${searchMs.toFixed(2)}ms`
    );

    expect(match?.name).toBe('Optical Frame Model 4999');
    expect(filtered.length).toBeGreaterThan(0);
    expect(searchMs).toBeLessThan(250);
  });
});
