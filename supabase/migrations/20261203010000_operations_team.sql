create table if not exists public.store_staff (
  id bigint generated always as identity primary key,
  store_id integer not null references public.stores(id) on delete cascade,
  email text not null,
  role text not null check (role in ('cozinha','garcom','caixa','gerente')),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique(store_id,email)
);
create index if not exists store_staff_email_idx on public.store_staff(lower(email)) where active;
alter table public.store_staff enable row level security;

create table if not exists public.delivery_settlements (
  id bigint generated always as identity primary key,
  store_id integer not null references public.stores(id) on delete cascade,
  driver_name text not null,
  order_ids integer[] not null default '{}',
  received_cents bigint not null default 0,
  change_cents bigint not null default 0,
  fee_cents bigint not null default 0,
  expected_cents bigint not null default 0,
  handed_over_cents bigint not null default 0,
  difference_cents bigint not null default 0,
  notes text,
  created_at timestamptz not null default now()
);
create index if not exists delivery_settlements_store_idx on public.delivery_settlements(store_id,created_at desc);
alter table public.delivery_settlements enable row level security;
create table if not exists public.delivery_settlement_orders (
  store_id integer not null references public.stores(id) on delete cascade,
  order_id integer primary key references public.orders(id) on delete cascade,
  settlement_id bigint not null references public.delivery_settlements(id) on delete cascade
);
alter table public.delivery_settlement_orders enable row level security;

create or replace function public.mv_register_delivery_settlement(
 p_store_id integer,p_driver_name text,p_order_ids integer[],p_received bigint,
 p_change bigint,p_fee bigint,p_expected bigint,p_handed bigint,p_notes text
) returns bigint language plpgsql security invoker set search_path=public as $$
declare v_id bigint;
begin
 if array_length(p_order_ids,1) is null or array_length(p_order_ids,1)>50 or
   (select count(distinct id) from public.orders where id=any(p_order_ids) and store_id=p_store_id and fulfillment='entrega' and status='concluido')<>array_length(p_order_ids,1)
 then raise exception 'Entregas inválidas'; end if;
 insert into public.delivery_settlements(store_id,driver_name,order_ids,received_cents,change_cents,fee_cents,expected_cents,handed_over_cents,difference_cents,notes)
 values(p_store_id,p_driver_name,p_order_ids,p_received,p_change,p_fee,p_expected,p_handed,p_handed-p_expected,p_notes) returning id into v_id;
 insert into public.delivery_settlement_orders(store_id,order_id,settlement_id) select p_store_id,unnest(p_order_ids),v_id;
 return v_id;
end $$;
revoke all on function public.mv_register_delivery_settlement(integer,text,integer[],bigint,bigint,bigint,bigint,bigint,text) from public,anon,authenticated;
grant execute on function public.mv_register_delivery_settlement(integer,text,integer[],bigint,bigint,bigint,bigint,bigint,text) to service_role;
