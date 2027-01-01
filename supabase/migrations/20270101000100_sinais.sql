create table public.mv_sinais(store_id bigint primary key references public.stores(id) on delete cascade, instante timestamptz not null default clock_timestamp());
alter table public.mv_sinais enable row level security;
revoke all on public.mv_sinais from public,anon,authenticated;
grant select on public.mv_sinais to authenticated;
create function public.mv_ve_sinal(loja bigint) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.stores where id=loja and owner_id=auth.uid())
 or exists(select 1 from public.store_staff where store_id=loja and user_id=auth.uid() and active);
$$;
revoke all on function public.mv_ve_sinal(bigint) from public;
grant execute on function public.mv_ve_sinal(bigint) to authenticated;
create policy ler_sinal on public.mv_sinais for select to authenticated using(public.mv_ve_sinal(store_id));
create function public.mv_sinalizar() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into public.mv_sinais(store_id) values(new.store_id) on conflict(store_id) do update set instante=clock_timestamp();
 return new;
end $$;
revoke all on function public.mv_sinalizar() from public;
create trigger mv_pedido_alterado after insert or update of status,doc,pay_status on public.orders for each row execute function public.mv_sinalizar();
alter publication supabase_realtime add table public.mv_sinais;
create unique index mv_checkout_unico on public.orders(store_id,(doc->>'tentativa')) where doc ? 'tentativa';
