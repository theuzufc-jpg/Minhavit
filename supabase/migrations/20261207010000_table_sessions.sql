create table if not exists public.table_sessions (
  id uuid primary key default gen_random_uuid(),
  store_id integer not null references public.stores(id) on delete cascade,
  table_no smallint not null check (table_no between 1 and 99),
  pin text not null check (pin ~ '^[0-9]{6}$'),
  secret text not null,
  opened_at timestamptz not null default now(),
  closed_at timestamptz,
  waiter_at timestamptz,
  bill_at timestamptz,
  verify_count integer not null default 0,
  verify_from timestamptz not null default now()
);
create unique index if not exists mv_one_open_table on public.table_sessions(store_id, table_no) where closed_at is null;
alter table public.table_sessions enable row level security;
revoke all on public.table_sessions from anon, authenticated;
grant select,insert,update on public.table_sessions to service_role;

alter table public.orders add column if not exists table_session_id uuid references public.table_sessions(id) on delete set null;
create index if not exists mv_orders_session on public.orders(table_session_id) where table_session_id is not null;

-- Lock on the same session row used by checkout and the cashier; no late order can enter a closed bill.
create or replace function public.mv_order_table_guard()
returns trigger language plpgsql set search_path=public,pg_temp as $$
declare s public.table_sessions%rowtype;
begin
 if new.table_session_id is null then return new; end if;
 select * into s from public.table_sessions where id=new.table_session_id for update;
 if not found or s.closed_at is not null or s.bill_at is not null or s.store_id<>new.store_id
    or new.fulfillment::text is distinct from 'mesa' or new.table_label is distinct from s.table_no::text then
   raise exception 'A comanda não está recebendo pedidos' using errcode='P0001';
 end if;
 return new;
end $$;
drop trigger if exists mv_order_table_guard on public.orders;
create trigger mv_order_table_guard before insert on public.orders for each row execute function public.mv_order_table_guard();

-- Limit PIN guesses atomically; correct joins clear the failure window.
create or replace function public.mv_join_table(p_store bigint,p_table integer,p_pin text)
returns table(state text,session_id uuid,session_secret text) language plpgsql set search_path=public,pg_temp as $$
declare s public.table_sessions%rowtype;
begin
 select * into s from public.table_sessions where store_id=p_store and table_no=p_table and closed_at is null for update;
 if not found then return query select 'closed'::text,null::uuid,null::text; return; end if;
 if s.verify_from < clock_timestamp()-interval '2 minutes' then
   update public.table_sessions set verify_count=0,verify_from=clock_timestamp() where id=s.id;
   s.verify_count=0;
 end if;
 if s.verify_count>=25 then return query select 'limited'::text,null::uuid,null::text; return; end if;
 if s.pin is distinct from p_pin then
   update public.table_sessions set verify_count=verify_count+1 where id=s.id;
   return query select 'invalid'::text,null::uuid,null::text; return;
 end if;
 update public.table_sessions set verify_count=0,verify_from=clock_timestamp() where id=s.id;
 return query select 'ok'::text,s.id,s.secret;
end $$;

create or replace function public.mv_close_table(p_store bigint,p_session uuid,p_total bigint,p_method text)
returns bigint language plpgsql set search_path=public,pg_temp as $$
declare s public.table_sessions%rowtype; t bigint; ts timestamptz:=clock_timestamp();
begin
 if p_method not in ('dinheiro','cartao_entrega','pix_chave') or p_method is null then raise exception 'Forma de pagamento inválida'; end if;
 select * into s from public.table_sessions where store_id=p_store and id=p_session for update;
 if not found or s.closed_at is not null then raise exception 'Comanda já encerrada ou não encontrada'; end if;
 perform id from public.orders where table_session_id=s.id for update;
 select coalesce(sum(total_cents),0) into t from public.orders where table_session_id=s.id and status<>'cancelado';
 if t is distinct from p_total then raise exception 'A conta mudou. Confira o novo total antes de fechar'; end if;
 update public.orders set pay_status='pago', paid_at=ts, updated_at=ts,
   pay_method=(jsonb_populate_record(null::public.orders,jsonb_build_object('pay_method',p_method))).pay_method,
   doc=jsonb_set(jsonb_set(doc,'{pag,status}','"pago"'::jsonb),'{hist}',
     coalesce(doc->'hist','[]'::jsonb)||jsonb_build_array(jsonb_build_object('t',floor(extract(epoch from ts)*1000),'s','Conta da mesa paga')))
   where table_session_id=s.id and status<>'cancelado' and pay_status<>'pago';
 update public.table_sessions set closed_at=ts,waiter_at=null where id=s.id;
 return t;
end $$;
revoke all on function public.mv_order_table_guard() from public,anon,authenticated;
revoke all on function public.mv_join_table(bigint,integer,text) from public,anon,authenticated;
revoke all on function public.mv_close_table(bigint,uuid,bigint,text) from public,anon,authenticated;
grant execute on function public.mv_join_table(bigint,integer,text) to service_role;
grant execute on function public.mv_close_table(bigint,uuid,bigint,text) to service_role;
