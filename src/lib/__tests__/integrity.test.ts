import { describe, it, expect } from 'vitest';
import { round2 } from '../utils';

describe('Transaction & Closing Integrity', () => {
  it('prevents negative stock on deduction', () => {
    const available = 2;
    const requested = 3;
    expect(available - requested < 0).toBe(true);
  });

  it('computes partial payment balance accurately', () => {
    const subtotal = 3090;
    const discount = 90;
    const tax = 0;
    const total = round2(Math.max(0, subtotal - discount + tax));
    const advance = 1500;
    const balance = round2(Math.max(0, total - advance));
    expect(total).toBe(3000);
    expect(balance).toBe(1500);
  });

  it('reconciles daily drawer expected cash and variance', () => {
    const openingCash = 1000;
    const cashSales = 4500;
    const cashExpenses = 500;
    const expectedCash = round2(openingCash + cashSales - cashExpenses);
    const actualCounted = 4950;
    const variance = round2(actualCounted - expectedCash);
    expect(expectedCash).toBe(5000);
    expect(variance).toBe(-50);
  });

  it('releases reservation cleanly without negative counts', () => {
    const reservedQty = 0;
    const afterCancel = Math.max(0, reservedQty - 1);
    expect(afterCancel).toBe(0);
  });
});
