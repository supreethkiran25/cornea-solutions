import { describe, it, expect } from 'vitest';
import {
  escapeCsvCell,
  generateInternalSku,
  isExpiredDate,
  round2,
  buildWhatsAppLink,
} from '../utils';
import { prescriptionSchema } from '../validation';

describe('Cornea OS utilities', () => {
  it('generates formatted internal SKUs by category', () => {
    expect(generateInternalSku('Spectacle frames', 1)).toBe('CS-FRM-000001');
    expect(generateInternalSku('Sunglasses', 12)).toBe('CS-SUN-000012');
    expect(generateInternalSku('Prescription lenses', 3)).toBe('CS-LNS-000003');
    expect(generateInternalSku('Contact lenses', 99)).toBe('CS-CLN-000099');
  });

  it('protects CSV export cells against formula injection', () => {
    expect(escapeCsvCell('=SUM(A1:A2)')).toBe(`"'=SUM(A1:A2)"`);
    expect(escapeCsvCell('+123')).toBe(`"'+123"`);
    expect(escapeCsvCell('Normal Frame')).toBe(`"Normal Frame"`);
  });

  it('rounds currency safely', () => {
    expect(round2(0.1 + 0.2)).toBe(0.3);
    expect(round2(1499.995)).toBe(1500);
  });

  it('detects expired contact lens dates', () => {
    expect(isExpiredDate('2020-01-01')).toBe(true);
    expect(isExpiredDate('2099-01-01')).toBe(false);
    expect(isExpiredDate(undefined)).toBe(false);
  });

  it('builds a normalized Indian WhatsApp link', () => {
    const url = buildWhatsAppLink('9876543210', 'Ready for pickup');
    expect(url).toContain('https://wa.me/919876543210?text=');
  });

  it('validates prescription axis between 0 and 180', () => {
    const valid = prescriptionSchema.safeParse({
      customerId: 'cus_1',
      rxDate: '2026-12-19',
      odAxis: '90',
      osAxis: '180',
    });
    expect(valid.success).toBe(true);

    const invalid = prescriptionSchema.safeParse({
      customerId: 'cus_1',
      rxDate: '2026-12-19',
      odAxis: '210',
    });
    expect(invalid.success).toBe(false);
  });
});
