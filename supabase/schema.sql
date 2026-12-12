-- Ejecuta este archivo en el SQL Editor del proyecto Supabase.
create table if not exists public.menu_items (
  id text primary key,
  name text not null,
  price integer not null check (price > 0),
  available boolean not null default true
);

alter table public.menu_items enable row level security;
grant select on table public.menu_items to anon;
create policy "Visitors can read available menu items"
  on public.menu_items for select to anon
  using (available = true);

-- Prices below are temporary and must match src/data/menu.js until the real menu is provided.
insert into public.menu_items (id, name, price) values
  ('chorizo', 'Chorizo artesanal', 18000),
  ('provoleta', 'Provoleta al fuego', 26000),
  ('entraña', 'Entraña al carbón', 59000),
  ('costillas', 'Costillas de la casa', 52000),
  ('punta', 'Punta de anca', 64000),
  ('vegetales', 'Vegetales a la leña', 32000),
  ('limonada', 'Limonada de panela', 9500),
  ('soda', 'Soda de frutos rojos', 12000)
on conflict (id) do nothing;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  customer_name text not null check (char_length(customer_name) between 1 and 48),
  table_number text not null check (char_length(table_number) between 1 and 8),
  items jsonb not null check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) > 0),
  total integer not null check (total > 0),
  status text not null default 'nuevo' check (status in ('nuevo', 'en preparación', 'listo'))
);

alter table public.orders enable row level security;
alter table public.orders replica identity full;

-- Rebuild names and prices from the database menu so a browser cannot change the bill.
create or replace function public.validate_order_items()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  line jsonb;
  menu_name text;
  menu_price integer;
  quantity_value integer;
  verified_items jsonb := '[]'::jsonb;
  calculated_total integer := 0;
begin
  if jsonb_typeof(new.items) <> 'array' or jsonb_array_length(new.items) = 0 then
    raise exception 'El pedido debe incluir al menos un plato.';
  end if;

  for line in select value from jsonb_array_elements(new.items)
  loop
    quantity_value := (line ->> 'quantity')::integer;
    if quantity_value < 1 or quantity_value > 20 then
      raise exception 'La cantidad debe estar entre 1 y 20.';
    end if;

    select name, price into menu_name, menu_price
      from public.menu_items
      where id = line ->> 'id' and available = true;
    if not found then
      raise exception 'Uno de los productos ya no está disponible.';
    end if;

    verified_items := verified_items || jsonb_build_array(jsonb_build_object(
      'id', line ->> 'id',
      'name', menu_name,
      'quantity', quantity_value,
      'unit_price', menu_price
    ));
    calculated_total := calculated_total + menu_price * quantity_value;
  end loop;

  new.items := verified_items;
  new.total := calculated_total;
  new.status := 'nuevo';
  return new;
end;
$$;

drop trigger if exists verify_order_before_insert on public.orders;
create trigger verify_order_before_insert
  before insert on public.orders
  for each row execute function public.validate_order_items();

-- Los visitantes pueden crear pedidos, pero no leer ni modificar la lista.
grant insert on table public.orders to anon;
create policy "Visitors can place an order"
  on public.orders for insert to anon
  with check (
    char_length(customer_name) between 1 and 48
    and char_length(table_number) between 1 and 8
    and jsonb_typeof(items) = 'array'
    and jsonb_array_length(items) > 0
    and total > 0
    and status = 'nuevo'
  );

-- Solo usuarios del equipo con app_metadata.role = 'staff' pueden ver y actualizar pedidos.
grant select, update on table public.orders to authenticated;
create policy "Staff can read orders"
  on public.orders for select to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'staff');
create policy "Staff can update orders"
  on public.orders for update to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'staff')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'staff');

-- Publica los cambios para que el panel de cocina reciba pedidos en tiempo real.
do $$
begin
  alter publication supabase_realtime add table public.orders;
exception when duplicate_object then
  null;
end $$;
