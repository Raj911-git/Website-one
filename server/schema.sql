-- =========================================================================
-- RUSTAM KITCHEN SUPABASE SCHEMA
-- Run this in your Supabase SQL Editor:
-- https://supabase.com/dashboard/project/dmqoqlujyeztaqchihht/sql/new
-- =========================================================================

-- 1. Orders Table (With Ordered Time & Customer Arrival Time)
create table if not exists public.orders (
  id text primary key,
  customer_name text not null,
  customer_phone text not null,
  customer_email text,
  order_type text not null,
  order_date text not null,
  order_time text not null,          -- Time order was placed
  arrival_time text not null,        -- Expected arrival time at restaurant
  items jsonb not null,              -- Ordered dishes and quantities
  subtotal numeric not null,
  discount numeric default 0,
  gst numeric not null,
  grand_total numeric not null,
  payment_method text not null,
  special_instructions text,
  status text default 'Preparing in Kitchen',
  created_at timestamptz default now()
);

-- Enable RLS & public access for orders
alter table public.orders enable row level security;

create policy "Allow public order insertion"
  on public.orders for insert
  with check (true);

create policy "Allow public order selection"
  on public.orders for select
  using (true);

-- 2. Table Reservations Table
create table if not exists public.reservations (
  id bigint primary key generated always as identity,
  guest_name text not null,
  guest_phone text not null,
  reservation_date date not null,
  time_slot text not null,
  party_size text not null,
  seating_area text not null,
  special_requests text,
  created_at timestamptz default now()
);

-- Enable RLS & public access for reservations
alter table public.reservations enable row level security;

create policy "Allow public reservation insertion"
  on public.reservations for insert
  with check (true);

create policy "Allow public reservation selection"
  on public.reservations for select
  using (true);

-- 3. Customer Reviews Table
create table if not exists public.reviews (
  id bigint primary key generated always as identity,
  author text not null,
  location text default 'Verified Diner',
  rating int check (rating between 1 and 5),
  text text not null,
  platform text default 'Direct Website',
  created_at timestamptz default now()
);

alter table public.reviews enable row level security;

create policy "Allow public review insertion"
  on public.reviews for insert
  with check (true);

create policy "Allow public review selection"
  on public.reviews for select
  using (true);

-- 4. Newsletter Subscribers Table
create table if not exists public.newsletter_subscribers (
  id bigint primary key generated always as identity,
  email text not null unique,
  subscribed_at timestamptz default now()
);

alter table public.newsletter_subscribers enable row level security;

create policy "Allow public newsletter signup"
  on public.newsletter_subscribers for insert
  with check (true);

create policy "Allow public newsletter select"
  on public.newsletter_subscribers for select
  using (true);

-- 5. Contact Inquiries Table
create table if not exists public.contact_inquiries (
  id bigint primary key generated always as identity,
  name text not null,
  phone text,
  email text,
  message text not null,
  created_at timestamptz default now()
);

alter table public.contact_inquiries enable row level security;

create policy "Allow public contact insertion"
  on public.contact_inquiries for insert
  with check (true);
