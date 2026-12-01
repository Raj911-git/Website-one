-- =========================================================================
-- MAISON AURELIA / RESTAURANT SAAS PLATFORM — V2 MIGRATION SCRIPT
-- Non-destructive: preserves all existing data and structures.
-- Run in Supabase SQL Editor:
-- https://supabase.com/dashboard/project/dmqoqlujyeztaqchihht/sql/new
-- =========================================================================

-- 1. Create Restaurants / Tenants Table
create table if not exists public.restaurants (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  tagline text,
  currency text default '₹',
  contact jsonb default '{
    "phone": "+1 (800) 888-AURELIA",
    "email": "concierge@maisonaurelia.com",
    "address": "74 Royal Promenade, Luxury Hotel District",
    "city": "Metropolis"
  }'::jsonb,
  hours jsonb default '{
    "open": "10:00 AM",
    "close": "10:30 PM",
    "days": "Monday – Sunday",
    "kitchenCloses": "10:00 PM"
  }'::jsonb,
  branding jsonb default '{
    "palette": "luxury-amber",
    "logoLetter": "A",
    "primaryColor": "#C05800",
    "backgroundColor": "#0F0904",
    "fontFamily": "Cinzel, serif"
  }'::jsonb,
  settings jsonb default '{
    "allowScheduledOrders": true,
    "allowTableReservations": true,
    "gstPercentage": 5,
    "requirePhone": true
  }'::jsonb,
  created_at timestamptz default now()
);

-- Enable RLS for Restaurants
alter table public.restaurants enable row level security;

create policy "Allow public read access to restaurants"
  on public.restaurants for select
  using (true);

-- 2. Insert Default Restaurant Tenant (Maison Aurelia)
insert into public.restaurants (id, slug, name, tagline)
values (
  '00000000-0000-0000-0000-000000000001',
  'maison-aurelia',
  'Maison Aurelia',
  'Where Epicurean Mastery Meets Grand Hospitality'
)
on conflict (slug) do update set
  name = excluded.name,
  tagline = excluded.tagline;

-- 3. Add restaurant_id to Orders (Non-destructive, defaults to Maison Aurelia)
do $$
begin
  if not exists (
    select 1 from information_schema.columns 
    where table_name = 'orders' and column_name = 'restaurant_id'
  ) then
    alter table public.orders 
      add column restaurant_id uuid references public.restaurants(id) default '00000000-0000-0000-0000-000000000001';
  end if;
end $$;

-- 4. Add restaurant_id and status history to Reservations
do $$
begin
  if not exists (
    select 1 from information_schema.columns 
    where table_name = 'reservations' and column_name = 'restaurant_id'
  ) then
    alter table public.reservations 
      add column restaurant_id uuid references public.restaurants(id) default '00000000-0000-0000-0000-000000000001';
  end if;

  if not exists (
    select 1 from information_schema.columns 
    where table_name = 'reservations' and column_name = 'status'
  ) then
    alter table public.reservations 
      add column status text default 'Pending Approval';
  end if;

  if not exists (
    select 1 from information_schema.columns 
    where table_name = 'reservations' and column_name = 'table_id'
  ) then
    alter table public.reservations 
      add column table_id text;
  end if;
end $$;

-- 5. Create Dynamic Tables Inventory Table for Multi-Tenant Seating
create table if not exists public.dining_tables (
  id text not null,
  restaurant_id uuid references public.restaurants(id) default '00000000-0000-0000-0000-000000000001',
  name text not null,
  capacity int not null default 2,
  seating_area text not null default 'Indoor Grand Hall',
  status text not null default 'available', -- 'available' | 'reserved' | 'occupied' | 'blocked'
  current_guest text,
  primary key (id, restaurant_id)
);

alter table public.dining_tables enable row level security;

create policy "Allow public read access to dining tables"
  on public.dining_tables for select
  using (true);

-- Security Fix: Restrict table updates exclusively to authenticated staff or service role
create policy "Allow staff update access to dining tables"
  on public.dining_tables for update
  using (auth.role() = 'authenticated' or auth.role() = 'service_role');

-- 6. Seed Default Dining Tables for Maison Aurelia
insert into public.dining_tables (id, restaurant_id, name, capacity, seating_area, status)
values
  ('T1', '00000000-0000-0000-0000-000000000001', 'Table 1 (Couple Candlelight)', 2, 'Candlelight Courtyard', 'available'),
  ('T2', '00000000-0000-0000-0000-000000000001', 'Table 2 (Royal Booth)', 4, 'Indoor Grand Hall', 'available'),
  ('T3', '00000000-0000-0000-0000-000000000001', 'Table 3 (Starlight Pavilion)', 2, 'Rooftop Starlight Pavilion', 'available'),
  ('T4', '00000000-0000-0000-0000-000000000001', 'Table 4 (Executive Banquet)', 6, 'Indoor Grand Hall', 'available'),
  ('T5', '00000000-0000-0000-0000-000000000001', 'Table 5 (Courtyard Corner)', 4, 'Candlelight Courtyard', 'available'),
  ('T6', '00000000-0000-0000-0000-000000000001', 'Table 6 (Presidential Suite)', 8, 'Private Dining Suite', 'available')
on conflict (id, restaurant_id) do nothing;

-- 7. Staff Accounts & Role-Based Access Control Table
create table if not exists public.staff_accounts (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid references public.restaurants(id) default '00000000-0000-0000-0000-000000000001',
  username text not null,
  role text not null default 'kitchen_staff', -- 'owner' | 'manager' | 'kitchen_staff' | 'waitstaff'
  pin_code text not null,                     -- Scoped access PIN or hashed password
  full_name text not null,
  is_active boolean default true,
  created_at timestamptz default now(),
  unique (restaurant_id, username)
);

alter table public.staff_accounts enable row level security;

-- Security Fix: Restrict staff credentials exclusively to authenticated service role or backend
-- Never expose staff accounts or plaintext PINs to public anonymous anon clients!
create policy "Allow staff authentication"
  on public.staff_accounts for all
  using (auth.role() = 'authenticated' or auth.role() = 'service_role');

-- Seed default Maison Aurelia staff roles (replace placeholder passcodes with strong alphanumeric passwords before deploying)
insert into public.staff_accounts (restaurant_id, username, role, pin_code, full_name)
values
  ('00000000-0000-0000-0000-000000000001', 'manager', 'manager', 'REPLACE_WITH_STRONG_MANAGER_PASSWORD', 'General Manager'),
  ('00000000-0000-0000-0000-000000000001', 'chef', 'kitchen_staff', 'REPLACE_WITH_STRONG_CHEF_PASSWORD', 'Executive Chef')
on conflict (restaurant_id, username) do nothing;

-- 8. Customer Profiles & Saved Addresses Table
create table if not exists public.customer_profiles (
  id uuid primary key default gen_random_uuid(),
  phone text not null unique,
  name text not null,
  email text,
  tier text default 'Standard Guest',
  loyalty_points int default 0,
  saved_addresses jsonb default '[]'::jsonb,
  created_at timestamptz default now()
);

alter table public.customer_profiles enable row level security;

-- Security Fix: Customer PII must be accessed only via authenticated sessions or backend service role
create policy "Allow customer profile access"
  on public.customer_profiles for all
  using (auth.role() = 'authenticated' or auth.role() = 'service_role');

