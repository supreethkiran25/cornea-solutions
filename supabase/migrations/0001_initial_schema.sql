-- Cornea OS — Initial PostgreSQL Schema for Supabase
-- Multi-tenant ready (organization_id + store_id), exact numeric currency,
-- Row Level Security, and atomic transactional RPCs.

create extension if not exists "pgcrypto";

-- 1. Tenancy & Access
create table if not exists organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  kannada_name text,
  owner_name text,
  created_at timestamptz not null default now()
);

create table if not exists store_locations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  name text not null,
  address text,
  plus_code text,
  phone text,
  email text,
  gstin text,
  is_primary boolean not null default false,
  created_at timestamptz not null default now()
);

create type user_role as enum ('owner', 'manager', 'sales', 'inventory', 'accountant');

create table if not exists user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  organization_id uuid not null references organizations(id) on delete cascade,
  store_id uuid references store_locations(id) on delete set null,
  full_name text not null,
  role user_role not null default 'sales',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists store_settings (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null unique references organizations(id) on delete cascade,
  store_id uuid references store_locations(id) on delete set null,
  invoice_prefix text not null default 'CS-INV-',
  next_invoice_number integer not null default 1,
  order_prefix text not null default 'CS-ORD-',
  next_order_number integer not null default 1,
  tax_enabled boolean not null default false,
  default_tax_rate numeric(5,2) not null default 0,
  barcode_label_size text not null default '50x25',
  onboarding_completed boolean not null default false,
  updated_at timestamptz not null default now()
);

-- 2. Suppliers & Laboratories
create table if not exists suppliers (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  name text not null,
  supplier_type text not null default 'supplier' check (supplier_type in ('supplier', 'laboratory', 'both')),
  contact_person text,
  phone text,
  email text,
  address text,
  gstin text,
  payment_terms text,
  balance_due numeric(12,2) not null default 0,
  created_at timestamptz not null default now()
);

-- 3. Products, Variants, Barcodes & Inventory
create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  store_id uuid references store_locations(id) on delete set null,
  name text not null,
  brand text,
  model_number text,
  category text not null,
  frame_type text,
  frame_shape text,
  frame_material text,
  warranty_months integer default 0,
  description text,
  status text not null default 'active' check (status in ('active', 'inactive', 'archived')),
  created_at timestamptz not null default now()
);

create table if not exists product_variants (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  product_id uuid not null references products(id) on delete cascade,
  sku text not null,
  barcode text not null,
  colour text,
  lens_width numeric(5,1),
  bridge_width numeric(5,1),
  temple_length numeric(5,1),
  purchase_price numeric(12,2) not null default 0,
  mrp numeric(12,2) not null default 0,
  selling_price numeric(12,2) not null default 0,
  stock_qty integer not null default 0 check (stock_qty >= 0),
  reserved_qty integer not null default 0 check (reserved_qty >= 0),
  reorder_level integer not null default 2,
  rack_location text,
  supplier_id uuid references suppliers(id) on delete set null,
  is_custom_order boolean not null default false,
  created_at timestamptz not null default now(),
  unique (organization_id, sku),
  unique (organization_id, barcode)
);

create table if not exists contact_lens_batches (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  variant_id uuid not null references product_variants(id) on delete cascade,
  batch_number text not null,
  power text,
  base_curve text,
  diameter text,
  pack_size text,
  replacement_schedule text,
  expiry_date date not null,
  qty integer not null default 0 check (qty >= 0),
  created_at timestamptz not null default now()
);

create table if not exists inventory_movements (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  variant_id uuid not null references product_variants(id) on delete cascade,
  movement_type text not null check (movement_type in (
    'opening_stock', 'purchase_receipt', 'sale', 'sales_return',
    'purchase_return', 'reservation', 'reservation_release', 'damaged', 'adjustment'
  )),
  previous_qty integer not null,
  change_qty integer not null,
  new_qty integer not null check (new_qty >= 0),
  reference_type text,
  reference_id uuid,
  reason text,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

-- 4. Customers & Prescriptions
create table if not exists customers (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  name text not null,
  phone text not null,
  email text,
  address text,
  notes text,
  marketing_consent boolean not null default false,
  outstanding_balance numeric(12,2) not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists prescriptions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  customer_id uuid not null references customers(id) on delete cascade,
  rx_date date not null default current_date,
  od_sph numeric(5,2),
  od_cyl numeric(5,2),
  od_axis integer check (od_axis between 0 and 180),
  od_add numeric(5,2),
  os_sph numeric(5,2),
  os_cyl numeric(5,2),
  os_axis integer check (os_axis between 0 and 180),
  os_add numeric(5,2),
  pd numeric(5,1),
  fitting_height numeric(5,1),
  prescriber text,
  notes text,
  is_snapshot boolean not null default false,
  created_at timestamptz not null default now()
);

-- 5. Sales, Invoices & Payments
create table if not exists sales (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  invoice_number text not null,
  customer_id uuid references customers(id) on delete set null,
  subtotal numeric(12,2) not null,
  discount_amount numeric(12,2) not null default 0,
  tax_amount numeric(12,2) not null default 0,
  total_amount numeric(12,2) not null,
  paid_amount numeric(12,2) not null default 0,
  balance_amount numeric(12,2) not null default 0,
  status text not null default 'completed' check (status in ('completed', 'partial', 'returned', 'cancelled')),
  idempotency_key text unique,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  unique (organization_id, invoice_number)
);

create table if not exists sale_items (
  id uuid primary key default gen_random_uuid(),
  sale_id uuid not null references sales(id) on delete cascade,
  variant_id uuid references product_variants(id) on delete set null,
  description text not null,
  quantity integer not null check (quantity > 0),
  unit_price numeric(12,2) not null,
  unit_cost numeric(12,2) not null default 0,
  line_total numeric(12,2) not null
);

create table if not exists payments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  sale_id uuid references sales(id) on delete set null,
  order_id uuid,
  customer_id uuid references customers(id) on delete set null,
  method text not null check (method in ('cash', 'upi', 'debit_card', 'credit_card', 'bank_transfer')),
  amount numeric(12,2) not null check (amount > 0),
  reference text,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

-- 6. Optical Orders
create table if not exists optical_orders (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  order_number text not null,
  customer_id uuid not null references customers(id) on delete restrict,
  frame_variant_id uuid references product_variants(id) on delete set null,
  lens_description text,
  prescription_id uuid references prescriptions(id) on delete set null,
  lab_id uuid references suppliers(id) on delete set null,
  status text not null default 'draft' check (status in (
    'draft', 'confirmed', 'awaiting_lenses', 'sent_to_lab', 'lens_received',
    'assembly', 'quality_check', 'ready', 'delivered', 'cancelled'
  )),
  total_amount numeric(12,2) not null default 0,
  advance_paid numeric(12,2) not null default 0,
  balance_amount numeric(12,2) not null default 0,
  expected_delivery_date date,
  instructions text,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  unique (organization_id, order_number)
);

create table if not exists order_status_history (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references optical_orders(id) on delete cascade,
  from_status text,
  to_status text not null,
  note text,
  changed_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

-- 7. Expenses & Audit Logs
create table if not exists expenses (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  category text not null,
  amount numeric(12,2) not null check (amount > 0),
  method text not null default 'cash',
  expense_date date not null default current_date,
  notes text,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists audit_logs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  actor_id uuid references auth.users(id),
  action text not null,
  entity_type text not null,
  entity_id text,
  details jsonb,
  created_at timestamptz not null default now()
);

-- 8. Row Level Security Helpers
create or replace function auth_org_id() returns uuid
language sql stable security definer as $$
  select organization_id from user_profiles where id = auth.uid() limit 1;
$$;

create or replace function auth_role() returns user_role
language sql stable security definer as $$
  select role from user_profiles where id = auth.uid() limit 1;
$$;

alter table organizations enable row level security;
alter table store_locations enable row level security;
alter table user_profiles enable row level security;
alter table store_settings enable row level security;
alter table suppliers enable row level security;
alter table products enable row level security;
alter table product_variants enable row level security;
alter table contact_lens_batches enable row level security;
alter table inventory_movements enable row level security;
alter table customers enable row level security;
alter table prescriptions enable row level security;
alter table sales enable row level security;
alter table sale_items enable row level security;
alter table payments enable row level security;
alter table optical_orders enable row level security;
alter table order_status_history enable row level security;
alter table expenses enable row level security;
alter table audit_logs enable row level security;

-- Organization-scoped policies
create policy "org_isolation_products" on products
  for all using (organization_id = auth_org_id()) with check (organization_id = auth_org_id());

create policy "org_isolation_variants" on product_variants
  for all using (organization_id = auth_org_id()) with check (organization_id = auth_org_id());

create policy "org_isolation_customers" on customers
  for all using (organization_id = auth_org_id()) with check (organization_id = auth_org_id());

create policy "rx_authorized_roles" on prescriptions
  for all using (
    organization_id = auth_org_id()
    and auth_role() in ('owner', 'manager', 'sales')
  ) with check (
    organization_id = auth_org_id()
    and auth_role() in ('owner', 'manager', 'sales')
  );

create policy "org_isolation_sales" on sales
  for all using (organization_id = auth_org_id()) with check (organization_id = auth_org_id());

create policy "org_isolation_orders" on optical_orders
  for all using (organization_id = auth_org_id()) with check (organization_id = auth_org_id());

create policy "expenses_finance_roles" on expenses
  for all using (
    organization_id = auth_org_id()
    and auth_role() in ('owner', 'manager', 'accountant')
  ) with check (
    organization_id = auth_org_id()
    and auth_role() in ('owner', 'manager', 'accountant')
  );

create index if not exists idx_variants_barcode on product_variants(organization_id, barcode);
create index if not exists idx_variants_sku on product_variants(organization_id, sku);
create index if not exists idx_customers_phone on customers(organization_id, phone);
create index if not exists idx_sales_created on sales(organization_id, created_at desc);
create index if not exists idx_orders_status on optical_orders(organization_id, status);
