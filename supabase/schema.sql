-- OUERGHA database foundation
-- Run this file in Supabase SQL Editor after creating a project.
-- Create admin accounts with Supabase Auth, then insert their UUID into admin_users.
-- Do NOT store passwords in this table or in frontend code.

create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  price numeric(10,2) not null check (price >= 0),
  image_url text,
  active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique default ('OU-' || upper(substr(encode(gen_random_bytes(6),'hex'),1,10))),
  first_name text not null,
  last_name text not null,
  phone text not null,
  city text not null,
  address text not null,
  status text not null default 'pending' check (status in ('pending','confirmed','processing','shipped','delivered','cancelled')),
  total numeric(10,2) not null default 0 check (total >= 0),
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  unit_price numeric(10,2) not null check (unit_price >= 0),
  quantity integer not null check (quantity > 0)
);

alter table public.admin_users enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

create or replace function public.is_ouergha_admin()
returns boolean language sql stable security definer
set search_path = public
as $$ select exists(select 1 from public.admin_users where user_id = auth.uid()); $$;

drop policy if exists "Active products are public" on public.products;
create policy "Active products are public" on public.products for select using (active = true or public.is_ouergha_admin());
drop policy if exists "Admins manage products" on public.products;
create policy "Admins manage products" on public.products for all using (public.is_ouergha_admin()) with check (public.is_ouergha_admin());

drop policy if exists "Admins read orders" on public.orders;
create policy "Admins read orders" on public.orders for select using (public.is_ouergha_admin());
drop policy if exists "Admins update orders" on public.orders;
create policy "Admins update orders" on public.orders for update using (public.is_ouergha_admin()) with check (public.is_ouergha_admin());
drop policy if exists "Admins read order items" on public.order_items;
create policy "Admins read order items" on public.order_items for select using (public.is_ouergha_admin());

-- Customers can submit orders only through this function.
-- It validates active products and calculates totals server-side.
create or replace function public.place_order(customer jsonb, items jsonb)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  new_order_id uuid;
  new_order_number text;
  item jsonb;
  product_row public.products%rowtype;
  qty integer;
  order_total numeric(10,2) := 0;
begin
  if jsonb_typeof(customer) <> 'object' or jsonb_typeof(items) <> 'array' or jsonb_array_length(items) = 0 then
    raise exception 'Invalid order';
  end if;
  if length(trim(coalesce(customer->>'first_name',''))) < 1
     or length(trim(coalesce(customer->>'last_name',''))) < 1
     or length(trim(coalesce(customer->>'phone',''))) < 8
     or length(trim(coalesce(customer->>'city',''))) < 1
     or length(trim(coalesce(customer->>'address',''))) < 5 then
    raise exception 'Invalid customer details';
  end if;

  insert into public.orders(first_name,last_name,phone,city,address)
  values(trim(customer->>'first_name'),trim(customer->>'last_name'),trim(customer->>'phone'),trim(customer->>'city'),trim(customer->>'address'))
  returning id,order_number into new_order_id,new_order_number;

  for item in select * from jsonb_array_elements(items) loop
    qty := (item->>'quantity')::integer;
    if qty < 1 or qty > 20 then raise exception 'Invalid quantity'; end if;
    select * into product_row from public.products where id = (item->>'product_id')::uuid and active = true;
    if not found then raise exception 'Product unavailable'; end if;
    order_total := order_total + product_row.price * qty;
    insert into public.order_items(order_id,product_id,product_name,unit_price,quantity)
    values(new_order_id,product_row.id,product_row.name,product_row.price,qty);
  end loop;

  update public.orders set total = order_total where id = new_order_id;
  return new_order_number;
end;
$$;

revoke all on function public.place_order(jsonb,jsonb) from public;
grant execute on function public.place_order(jsonb,jsonb) to anon, authenticated;
