-- Cornea OS — Migration 0002
-- Atomic PostgreSQL transaction functions (idempotency-key protected)
-- and Daily Store Closing audit table.

-- 1. Daily Closings Table
create table if not exists daily_closings (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  closing_date date not null,
  opening_cash numeric(12,2) not null default 0,
  cash_sales numeric(12,2) not null default 0,
  upi_payments numeric(12,2) not null default 0,
  card_payments numeric(12,2) not null default 0,
  expenses numeric(12,2) not null default 0,
  refunds numeric(12,2) not null default 0,
  advance_payments numeric(12,2) not null default 0,
  expected_cash numeric(12,2) not null default 0,
  actual_cash numeric(12,2) not null default 0,
  variance numeric(12,2) not null default 0,
  notes text,
  closed_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  unique (organization_id, closing_date)
);

alter table daily_closings enable row level security;

create policy "daily_closings_finance_roles" on daily_closings
  for all using (
    organization_id = auth_org_id()
    and auth_role() in ('owner', 'manager', 'accountant')
  ) with check (
    organization_id = auth_org_id()
    and auth_role() in ('owner', 'manager', 'accountant')
  );

-- 2. Atomic Stock Adjustment RPC
create or replace function adjust_stock(
  p_variant_id uuid,
  p_change_qty integer,
  p_movement_type text,
  p_reason text
) returns integer
language plpgsql security definer as $$
declare
  v_org_id uuid := auth_org_id();
  v_prev_qty integer;
  v_new_qty integer;
begin
  select stock_qty into v_prev_qty
  from product_variants
  where id = p_variant_id and organization_id = v_org_id
  for update;

  if not found then
    raise exception 'Product variant not found';
  end if;

  v_new_qty := v_prev_qty + p_change_qty;
  if v_new_qty < 0 then
    raise exception 'Stock cannot go negative (available: %)', v_prev_qty;
  end if;

  update product_variants
  set stock_qty = v_new_qty
  where id = p_variant_id;

  insert into inventory_movements (
    organization_id, variant_id, movement_type, previous_qty, change_qty, new_qty, reason, created_by
  ) values (
    v_org_id, p_variant_id, p_movement_type, v_prev_qty, p_change_qty, v_new_qty, p_reason, auth.uid()
  );

  return v_new_qty;
end;
$$;

-- 3. Atomic Sale Commit RPC (Idempotent, prevents negative stock)
create or replace function commit_sale(
  p_idempotency_key text,
  p_customer_id uuid,
  p_items jsonb,
  p_discount numeric(12,2),
  p_tax numeric(12,2),
  p_payments jsonb
) returns uuid
language plpgsql security definer as $$
declare
  v_org_id uuid := auth_org_id();
  v_existing_id uuid;
  v_sale_id uuid;
  v_invoice_number text;
  v_subtotal numeric(12,2) := 0;
  v_total numeric(12,2) := 0;
  v_paid numeric(12,2) := 0;
  v_balance numeric(12,2) := 0;
  v_item jsonb;
  v_pay jsonb;
  v_variant_id uuid;
  v_qty integer;
  v_price numeric(12,2);
  v_prev_qty integer;
  v_is_custom boolean;
begin
  -- Idempotency check
  select id into v_existing_id
  from sales
  where idempotency_key = p_idempotency_key and organization_id = v_org_id;
  if v_existing_id is not null then
    return v_existing_id;
  end if;

  -- Generate sequential invoice number
  update store_settings
  set next_invoice_number = next_invoice_number + 1
  where organization_id = v_org_id
  returning invoice_prefix || lpad((next_invoice_number - 1)::text, 6, '0') into v_invoice_number;

  -- Compute subtotal
  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := (v_item->>'qty')::integer;
    v_price := (v_item->>'unitPrice')::numeric(12,2);
    v_subtotal := v_subtotal + round(v_qty * v_price, 2);
  end loop;

  v_total := greatest(0, v_subtotal - coalesce(p_discount, 0) + coalesce(p_tax, 0));

  for v_pay in select * from jsonb_array_elements(p_payments) loop
    v_paid := v_paid + (v_pay->>'amount')::numeric(12,2);
  end loop;

  v_balance := greatest(0, v_total - v_paid);

  insert into sales (
    organization_id, invoice_number, customer_id, subtotal, discount_amount,
    tax_amount, total_amount, paid_amount, balance_amount, status, idempotency_key, created_by
  ) values (
    v_org_id, v_invoice_number, p_customer_id, v_subtotal, coalesce(p_discount, 0),
    coalesce(p_tax, 0), v_total, v_paid, v_balance,
    case when v_balance > 0 then 'partial' else 'completed' end,
    p_idempotency_key, auth.uid()
  ) returning id into v_sale_id;

  -- Deduct stock atomically
  for v_item in select * from jsonb_array_elements(p_items) loop
    v_variant_id := nullif(v_item->>'productId', '')::uuid;
    v_qty := (v_item->>'qty')::integer;
    v_price := (v_item->>'unitPrice')::numeric(12,2);

    insert into sale_items (sale_id, variant_id, description, quantity, unit_price, unit_cost, line_total)
    values (
      v_sale_id, v_variant_id, v_item->>'description', v_qty, v_price,
      coalesce((v_item->>'unitCost')::numeric(12,2), 0), round(v_qty * v_price, 2)
    );

    if v_variant_id is not null then
      select stock_qty, is_custom_order into v_prev_qty, v_is_custom
      from product_variants
      where id = v_variant_id and organization_id = v_org_id
      for update;

      if not coalesce(v_is_custom, false) then
        if v_prev_qty < v_qty then
          raise exception 'Insufficient stock (available: %, requested: %)', v_prev_qty, v_qty;
        end if;
        update product_variants set stock_qty = v_prev_qty - v_qty where id = v_variant_id;
        insert into inventory_movements (
          organization_id, variant_id, movement_type, previous_qty, change_qty, new_qty,
          reference_type, reference_id, reason, created_by
        ) values (
          v_org_id, v_variant_id, 'sale', v_prev_qty, -v_qty, v_prev_qty - v_qty,
          'sale', v_sale_id, 'Invoice ' || v_invoice_number, auth.uid()
        );
      end if;
    end if;
  end loop;

  -- Record payments
  for v_pay in select * from jsonb_array_elements(p_payments) loop
    insert into payments (organization_id, sale_id, customer_id, method, amount, reference, created_by)
    values (
      v_org_id, v_sale_id, p_customer_id, v_pay->>'method',
      (v_pay->>'amount')::numeric(12,2), v_pay->>'reference', auth.uid()
    );
  end loop;

  -- Update customer balance if partial
  if p_customer_id is not null and v_balance > 0 then
    update customers
    set outstanding_balance = outstanding_balance + v_balance
    where id = p_customer_id and organization_id = v_org_id;
  end if;

  return v_sale_id;
end;
$$;
