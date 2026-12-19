import { z } from 'zod';

export const prescriptionSchema = z.object({
  customerId: z.string().min(1, 'Select a customer'),
  rxDate: z.string().min(1, 'Date is required'),
  odSph: z.string().max(10).optional().default(''),
  odCyl: z.string().max(10).optional().default(''),
  odAxis: z
    .string()
    .optional()
    .default('')
    .refine(
      (v) => {
        if (!v) return true;
        const n = Number(v);
        return Number.isInteger(n) && n >= 0 && n <= 180;
      },
      { message: 'OD Axis must be an integer between 0 and 180' }
    ),
  odAdd: z.string().max(10).optional().default(''),
  osSph: z.string().max(10).optional().default(''),
  osCyl: z.string().max(10).optional().default(''),
  osAxis: z
    .string()
    .optional()
    .default('')
    .refine(
      (v) => {
        if (!v) return true;
        const n = Number(v);
        return Number.isInteger(n) && n >= 0 && n <= 180;
      },
      { message: 'OS Axis must be an integer between 0 and 180' }
    ),
  osAdd: z.string().max(10).optional().default(''),
  pd: z.string().max(10).optional().default(''),
  fittingHeight: z.string().max(10).optional().default(''),
  prescriber: z.string().max(120).optional().default(''),
  notes: z.string().max(500).optional().default(''),
});

export const customerSchema = z.object({
  name: z.string().trim().min(2, 'Customer name is required'),
  phone: z.string().trim().min(8, 'Enter a valid phone number').max(20),
  email: z.string().trim().email('Invalid email').or(z.literal('')).optional().default(''),
  address: z.string().trim().max(300).optional().default(''),
  notes: z.string().trim().max(500).optional().default(''),
  marketingConsent: z.boolean().default(false),
});

export const expenseSchema = z.object({
  category: z.string().min(1),
  amount: z.number().positive('Amount must be greater than 0'),
  method: z.enum(['cash', 'upi', 'debit_card', 'credit_card', 'bank_transfer']),
  expenseDate: z.string().min(1),
  notes: z.string().max(300).optional().default(''),
});
