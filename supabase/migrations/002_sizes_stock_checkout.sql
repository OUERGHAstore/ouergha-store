-- OUERGHA migration 002: sizes, stock, and secure size-aware checkout
alter table public.order_items add column if not exists size text;
create table if not exists public.product_sizes (
  product_id uuid not null references public.products(id) on delete cascade,
  size text not null check (size in ('XS','S','M','L','XL','XXL')),
  stock integer not null default 0 check (stock >= 0),
  primary key(product_id,size)
);
alter table public.product_sizes enable row level security;
drop policy if exists "Public can view active product sizes" on public.product_sizes;
create policy "Public can view active product sizes" on public.product_sizes
for select using (exists(select 1 from public.products p where p.id=product_id and p.active=true));
drop policy if exists "Admins manage product sizes" on public.product_sizes;
create policy "Admins manage product sizes" on public.product_sizes
for all using (public.is_ouergha_admin()) with check (public.is_ouergha_admin());

create or replace function public.place_order(customer jsonb, items jsonb)
returns text language plpgsql security definer set search_path=public
as $$
declare
  new_order_id uuid;
  new_order_number text;
  item jsonb;
  product_row public.products%rowtype;
  available_stock integer;
  qty integer;
  chosen_size text;
  order_total numeric(10,2):=0;
begin
  if customer is null or items is null
     or jsonb_typeof(customer) is distinct from 'object'
     or jsonb_typeof(items) is distinct from 'array'
     or jsonb_array_length(items)=0 or jsonb_array_length(items)>30 then
    raise exception 'Invalid order';
  end if;
  if length(trim(coalesce(customer->>'first_name','')))<1
    or length(trim(coalesce(customer->>'last_name','')))<1
    or length(regexp_replace(coalesce(customer->>'phone',''), '[^0-9+]', '', 'g'))<8
    or length(trim(coalesce(customer->>'city','')))<1
    or length(trim(coalesce(customer->>'address','')))<5 then
    raise exception 'Invalid customer details';
  end if;

  insert into public.orders(first_name,last_name,phone,city,address)
  values(trim(customer->>'first_name'),trim(customer->>'last_name'),
    trim(customer->>'phone'),trim(customer->>'city'),trim(customer->>'address'))
  returning id,order_number into new_order_id,new_order_number;

  for item in select * from jsonb_array_elements(items) loop
    qty:=(item->>'quantity')::integer;
    chosen_size:=upper(trim(coalesce(item->>'size','')));
    if qty<1 or qty>10 or chosen_size not in ('XS','S','M','L','XL','XXL') then
      raise exception 'Invalid item details';
    end if;
    select * into product_row from public.products
      where id=(item->>'product_id')::uuid and active=true;
    if not found then raise exception 'Product unavailable'; end if;

    select stock into available_stock from public.product_sizes
      where product_id=product_row.id and size=chosen_size for update;
    if not found or available_stock<qty then raise exception 'Selected size is out of stock'; end if;

    update public.product_sizes set stock=stock-qty
      where product_id=product_row.id and size=chosen_size;
    order_total:=order_total+product_row.price*qty;
    insert into public.order_items(order_id,product_id,product_name,unit_price,quantity,size)
      values(new_order_id,product_row.id,product_row.name,product_row.price,qty,chosen_size);
  end loop;

  update public.orders set total=order_total where id=new_order_id;
  return new_order_number;
end;
$$;
revoke all on function public.place_order(jsonb,jsonb) from public;
grant execute on function public.place_order(jsonb,jsonb) to anon,authenticated;
