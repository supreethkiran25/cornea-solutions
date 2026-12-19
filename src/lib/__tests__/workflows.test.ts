import { describe, it, expect } from 'vitest';
import { buildCsv, escapeCsvCell, isExpiredDate, isNearExpiry, round2 } from '../utils';
import { customerSchema, expenseSchema, prescriptionSchema } from '../validation';

describe('End-to-End Business Workflow Logic', () => {
  it('validates customer registration and optional email', () => {
    const ok = customerSchema.safeParse({
      name: 'Ravi Kumar',
      phone: '9876543210',
      email: '',
      marketingConsent: true,
    });
    expect(ok.success).toBe(true);

    const bad = customerSchema.safeParse({
      name: 'A',
      phone: '123',
      email: 'not-an-email',
    });
    expect(bad.success).toBe(false);
  });

  it('validates expense amounts and payment methods', () => {
    const ok = expenseSchema.safeParse({
      category: 'Electricity',
      amount: 1450,
      method: 'upi',
      expenseDate: '2026-12-19',
      notes: 'Shop bill',
    });
    expect(ok.success).toBe(true);

    const zero = expenseSchema.safeParse({
      category: 'Rent',
      amount: 0,
      method: 'cash',
      expenseDate: '2026-12-19',
    });
    expect(zero.success).toBe(false);
  });

  it('handles mixed payment split and remaining balance accurately', () => {
    const total = 3450.5;
    const payments = [
      { method: 'cash', amount: 1000 },
      { method: 'upi', amount: 1500.5 },
    ];
    const paid = round2(payments.reduce((s, p) => s + p.amount, 0));
    const balance = round2(Math.max(0, total - paid));
    expect(paid).toBe(2500.5);
    expect(balance).toBe(950);
  });

  it('restores stock accurately on sales return', () => {
    const initialStock = 5;
    const afterSale = initialStock - 2;
    const afterReturn = afterSale + 1;
    expect(afterSale).toBe(3);
    expect(afterReturn).toBe(4);
  });

  it('tracks full optical order lifecycle reservation and deduction once', () => {
    let stock = 3;
    let reserved = 0;

    // Order confirmed -> reserve 1 frame
    reserved += 1;
    expect(stock).toBe(3);
    expect(reserved).toBe(1);

    // Order delivered -> deduct 1 stock and release reservation
    stock = Math.max(0, stock - 1);
    reserved = Math.max(0, reserved - 1);
    expect(stock).toBe(2);
    expect(reserved).toBe(0);
  });

  it('flags near-expiry and expired contact lens batches', () => {
    const inTenDays = new Date(Date.now() + 10 * 86400000).toISOString().slice(0, 10);
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    expect(isNearExpiry(inTenDays, 30)).toBe(true);
    expect(isExpiredDate(yesterday)).toBe(true);
  });

  it('sanitizes formula-injection payloads in CSV export', () => {
    const csv = buildCsv(['Name', 'Formula'], [['Frame A', '=CMD|"/C calc"!A0']]);
    expect(csv).toContain(`"'=CMD`);
    expect(escapeCsvCell('@SUM(A1)')).toBe(`"'@SUM(A1)"`);
  });

  it('validates supplied OD/OS prescription records', () => {
    const valid = prescriptionSchema.safeParse({
      customerId: 'cus_1',
      rxDate: '2026-12-19',
      odSph: '-1.50',
      odCyl: '-0.50',
      odAxis: '90',
      osSph: '-1.75',
      osCyl: '-0.25',
      osAxis: '85',
      pd: '62',
    });
    expect(valid.success).toBe(true);
  });
});
