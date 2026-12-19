-- Cornea OS — Migration 0003: Dynamic RBAC, Custom Roles, Approvals & Security Audit
-- Backward-compatible extension of 0001_initial_schema.sql and 0002_atomic_transactions_and_closing.sql.

create table if not exists app_roles (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  name text not null,
  description text,
  is_super_admin boolean not null default false,
  is_system boolean not null default false,
  max_discount_percent numeric(5,2) not null default 0 check (max_discount_percent between 0 and 100),
  max_refund_amount numeric(12,2) not null default 0 check (max_refund_amount >= 0),
  archived boolean not null default false,
  created_at timestamptz not null default now(),
  unique (organization_id, name)
);

create table if not exists app_permissions (
  key text primary key,
  label text not null,
  module_group text not null,
  is_sensitive boolean not null default false
);

create table if not exists role_permissions (
  role_id uuid not null references app_roles(id) on delete cascade,
  permission_key text not null references app_permissions(key) on delete cascade,
  primary key (role_id, permission_key)
);

create table if not exists employee_profiles (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  auth_user_id uuid unique references auth.users(id) on delete set null,
  employee_code text not null,
  full_name text not null,
  username text not null,
  phone text,
  designation text,
  role_id uuid not null references app_roles(id) on delete restrict,
  status text not null default 'active' check (status in ('active', 'suspended', 'archived')),
  must_change_password boolean not null default true,
  joined_date date not null default current_date,
  created_at timestamptz not null default now(),
  unique (organization_id, username),
  unique (organization_id, employee_code)
);

create table if not exists approval_requests (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  requested_by uuid not null references employee_profiles(id),
  reviewed_by uuid references employee_profiles(id),
  action_type text not null,
  target_entity text not null,
  target_id text,
  reason text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

create table if not exists security_audit_logs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  actor_user_id uuid references auth.users(id),
  event_type text not null,
  entity_type text not null,
  entity_id text,
  details jsonb,
  created_at timestamptz not null default now()
);

alter table app_roles enable row level security;
alter table role_permissions enable row level security;
alter table employee_profiles enable row level security;
alter table approval_requests enable row level security;
alter table security_audit_logs enable row level security;

-- Centralized, non-recursive permission check helper
create or replace function has_permission(p_key text) returns boolean
language sql stable security definer as $$
  select exists (
    select 1
    from employee_profiles ep
    join app_roles r on r.id = ep.role_id
    left join role_permissions rp on rp.role_id = r.id and rp.permission_key = p_key
    where ep.auth_user_id = auth.uid()
      and ep.status = 'active'
      and r.archived = false
      and (r.is_super_admin = true or rp.permission_key is not null)
  );
$$;

create policy "org_roles_read" on app_roles
  for select using (organization_id = auth_org_id());

create policy "org_roles_manage" on app_roles
  for all using (organization_id = auth_org_id() and has_permission('roles.manage'))
  with check (organization_id = auth_org_id() and has_permission('roles.manage'));

create policy "org_employees_read" on employee_profiles
  for select using (organization_id = auth_org_id());

create policy "org_employees_manage" on employee_profiles
  for all using (organization_id = auth_org_id() and has_permission('team.manage'))
  with check (organization_id = auth_org_id() and has_permission('team.manage'));

create policy "org_approvals" on approval_requests
  for all using (organization_id = auth_org_id())
  with check (organization_id = auth_org_id());

create policy "org_audit_read" on security_audit_logs
  for select using (organization_id = auth_org_id() and has_permission('audit.view'));
