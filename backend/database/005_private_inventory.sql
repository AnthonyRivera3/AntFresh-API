-- Run once, in the existing AntFresh Supabase project. Transactional: failure rolls back.
-- Existing catalog rows are not edited or deleted. Catalog is shared reference data.
begin;

create table public.user_inventory (
    id bigint generated always as identity primary key,
    user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
    product_id bigint not null references public.products(id) on delete restrict,
    price numeric(12,2) not null check (price >= 0 and price <= 9999999999.99),
    quantity integer not null check (quantity >= 0),
    pallet_count integer not null check (pallet_count >= 0),
    units_per_pallet integer not null check (units_per_pallet >= 1),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    unique (user_id, product_id),
    check (pallet_count::bigint * units_per_pallet <= quantity)
);

create function public.antfresh_inventory_touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
    new.updated_at := now();
    return new;
end;
$$;
create trigger antfresh_inventory_updated_at
before update on public.user_inventory
for each row execute function public.antfresh_inventory_touch_updated_at();

alter table public.user_inventory enable row level security;
revoke all on public.user_inventory from public, anon, authenticated;
grant select, delete on public.user_inventory to authenticated;
grant insert (user_id, product_id, price, quantity, pallet_count, units_per_pallet)
    on public.user_inventory to authenticated;
grant update (price, quantity, pallet_count, units_per_pallet)
    on public.user_inventory to authenticated;
revoke all on sequence public.user_inventory_id_seq from public, anon, authenticated;
grant usage on sequence public.user_inventory_id_seq to authenticated;

create policy inventory_select_own on public.user_inventory
for select to authenticated using ((select auth.uid()) = user_id);
create policy inventory_insert_own on public.user_inventory
for insert to authenticated with check ((select auth.uid()) = user_id);
create policy inventory_update_own on public.user_inventory
for update to authenticated using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
create policy inventory_delete_own on public.user_inventory
for delete to authenticated using ((select auth.uid()) = user_id);

-- Explicit public read-only reference catalog for the embedded product join.
-- Legacy Project 4 API uses a privileged server key and is unaffected by these grants.
-- Do not store anyone's private stock or confidential info in these catalog tables.
alter table public.products enable row level security;
alter table public.departments enable row level security;
revoke all on public.products, public.departments from public, anon, authenticated;
grant select on public.products, public.departments to anon, authenticated;
create policy antfresh_shared_product_read on public.products
for select to anon, authenticated using (true);
create policy antfresh_shared_department_read on public.departments
for select to anon, authenticated using (true);

-- Restrictive policies also prevent old permissive write policies from granting
-- browser roles mutations if a column grant exists. Secret/service-role access bypasses RLS.
create policy antfresh_products_no_insert on public.products
as restrictive for insert to anon, authenticated with check (false);
create policy antfresh_products_no_update on public.products
as restrictive for update to anon, authenticated using (false) with check (false);
create policy antfresh_products_no_delete on public.products
as restrictive for delete to anon, authenticated using (false);
create policy antfresh_departments_no_insert on public.departments
as restrictive for insert to anon, authenticated with check (false);
create policy antfresh_departments_no_update on public.departments
as restrictive for update to anon, authenticated using (false) with check (false);
create policy antfresh_departments_no_delete on public.departments
as restrictive for delete to anon, authenticated using (false);

commit;
