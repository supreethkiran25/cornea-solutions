import { supabase } from './supabase';
import { MovementType, PaymentEntry, SaleItem } from './types';

/**
 * Calls the atomic PostgreSQL `commit_sale` RPC in Supabase.
 * Uses an idempotency key to prevent duplicate invoices on retry.
 */
export async function commitSaleRpc(params: {
  idempotencyKey: string;
  customerId?: string;
  items: SaleItem[];
  discountAmount: number;
  taxAmount: number;
  payments: PaymentEntry[];
}): Promise<{ ok: boolean; saleId?: string; error?: string }> {
  if (!supabase) {
    return {
      ok: false,
      error: 'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.',
    };
  }

  const { data, error } = await supabase.rpc('commit_sale', {
    p_idempotency_key: params.idempotencyKey,
    p_customer_id: params.customerId || null,
    p_items: params.items,
    p_discount: params.discountAmount,
    p_tax: params.taxAmount,
    p_payments: params.payments,
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  return { ok: true, saleId: String(data) };
}

/**
 * Calls the atomic PostgreSQL `adjust_stock` RPC in Supabase.
 * Enforces non-negative stock and writes an immutable `inventory_movements` row.
 */
export async function adjustStockRpc(params: {
  variantId: string;
  changeQty: number;
  movementType: MovementType;
  reason: string;
}): Promise<{ ok: boolean; newQty?: number; error?: string }> {
  if (!supabase) {
    return {
      ok: false,
      error: 'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.',
    };
  }

  const { data, error } = await supabase.rpc('adjust_stock', {
    p_variant_id: params.variantId,
    p_change_qty: params.changeQty,
    p_movement_type: params.movementType,
    p_reason: params.reason,
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  return { ok: true, newQty: Number(data) };
}
