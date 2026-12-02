-- Serializa alterações de estoque e credita cada cobrança uma única vez.
create or replace function public.mv_touch_store_config() returns trigger
language plpgsql set search_path = public, pg_temp as $$
begin
  if new.config is distinct from old.config then
    new.updated_at := greatest(clock_timestamp(), old.updated_at + interval '1 microsecond');
  end if;
  return new;
end $$;
drop trigger if exists mv_touch_store_config on public.stores;
create trigger mv_touch_store_config before update on public.stores
for each row execute function public.mv_touch_store_config();

create or replace function public.mv_adjust_stock(
  p_store_id bigint, p_lines jsonb, p_release boolean default false,
  p_expected_revision timestamptz default null
) returns void language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_config jsonb;
  v_updated_at timestamptz;
  v_line record;
  v_product_index integer;
  v_product jsonb;
  v_available integer;
begin
  select config, updated_at into v_config, v_updated_at
    from public.stores where id = p_store_id for update;
  if not found then raise exception 'Loja não encontrada'; end if;
  if not p_release and p_expected_revision is distinct from v_updated_at then
    raise exception 'A loja mudou. Atualize a página e tente novamente';
  end if;
  if jsonb_typeof(p_lines) is distinct from 'array' then raise exception 'Carrinho inválido'; end if;
  for v_line in
    select x.pid, x.v, sum(x.qtd)::integer as qtd
    from jsonb_to_recordset(p_lines) as x(pid text, v integer, qtd integer)
    where x.v is not null
    group by x.pid, x.v
  loop
    if v_line.qtd <= 0 or v_line.qtd > 5940 or v_line.v < 0 then raise exception 'Quantidade inválida'; end if;
    select (ord - 1)::integer, product into v_product_index, v_product
      from jsonb_array_elements(v_config->'prods') with ordinality as p(product, ord)
      where product->>'id' = v_line.pid limit 1;
    if v_product_index is null then
      if p_release then continue; end if;
      raise exception 'Produto indisponível';
    end if;
    if jsonb_typeof(v_product->'vars'->v_line.v) is distinct from 'object' then
      if p_release then continue; end if;
      raise exception 'Variação indisponível';
    end if;
    v_available := coalesce((v_product->'vars'->v_line.v->>'est')::integer, 0);
    if not p_release and v_available < v_line.qtd then raise exception 'Estoque insuficiente'; end if;
    v_config := jsonb_set(v_config,
      array['prods', v_product_index::text, 'vars', v_line.v::text, 'est'],
      to_jsonb(v_available + case when p_release then v_line.qtd else -v_line.qtd end));
    v_product_index := null;
  end loop;
  update public.stores set config = v_config where id = p_store_id;
end $$;
revoke all on function public.mv_adjust_stock(bigint, jsonb, boolean, timestamptz) from public, anon, authenticated;
grant execute on function public.mv_adjust_stock(bigint, jsonb, boolean, timestamptz) to service_role;

create unique index if not exists mv_plan_payment_once
  on public.plan_payments (store_id, mp_payment_id)
  where mp_payment_id is not null;

create or replace function public.mv_apply_recurring_payment(
  p_store_id bigint, p_payment_id text, p_amount integer, p_days integer
) returns boolean language plpgsql security definer set search_path = public, pg_temp as $$
declare v_until timestamptz;
begin
  if p_amount <= 0 or p_days not in (30, 365) then raise exception 'Cobrança inválida'; end if;
  select plan_paid_until into v_until from public.stores where id = p_store_id for update;
  if not found then raise exception 'Loja não encontrada'; end if;
  insert into public.plan_payments (store_id, plan, amount_cents, status, mp_payment_id)
    values (p_store_id, 'essencial', p_amount, 'approved', p_payment_id)
    on conflict (store_id, mp_payment_id) where mp_payment_id is not null do nothing;
  if not found then return false; end if;
  update public.stores set plan = 'essencial', plan_status = 'ativo',
    plan_paid_until = greatest(now(), coalesce(v_until, now())) + make_interval(days => p_days),
    updated_at = clock_timestamp() where id = p_store_id;
  return true;
end $$;
revoke all on function public.mv_apply_recurring_payment(bigint, text, integer, integer) from public, anon, authenticated;
grant execute on function public.mv_apply_recurring_payment(bigint, text, integer, integer) to service_role;

create or replace function public.mv_apply_plan_payment(
  p_store_id bigint, p_plan_payment_id bigint, p_plan text,
  p_payment_id text, p_amount integer, p_days integer
) returns boolean language plpgsql security definer set search_path = public, pg_temp as $$
declare v_until timestamptz;
begin
  if p_plan not in ('essencial', 'profissional') or p_amount <= 0 or p_days not in (30, 365) then
    raise exception 'Cobrança inválida';
  end if;
  select plan_paid_until into v_until from public.stores where id = p_store_id for update;
  if not found then raise exception 'Loja não encontrada'; end if;
  update public.plan_payments set status = 'approved', mp_payment_id = p_payment_id
    where id = p_plan_payment_id and store_id = p_store_id and plan = p_plan::public.plan_tier
      and amount_cents = p_amount and status <> 'approved'
      and (mp_payment_id is null or mp_payment_id = p_payment_id);
  if not found then return false; end if;
  update public.stores set plan = p_plan::public.plan_tier, plan_status = 'ativo',
    plan_paid_until = greatest(now(), coalesce(v_until, now())) + make_interval(days => p_days),
    updated_at = clock_timestamp() where id = p_store_id;
  return true;
end $$;
revoke all on function public.mv_apply_plan_payment(bigint, bigint, text, text, integer, integer) from public, anon, authenticated;
grant execute on function public.mv_apply_plan_payment(bigint, bigint, text, text, integer, integer) to service_role;
