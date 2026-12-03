-- Encerra um pedido e libera o estoque na mesma transação. O bloqueio da linha
-- do pedido impede que cancelamento, expiração e pagamento disputem a devolução.
create or replace function public.mv_close_order(
  p_store_id bigint, p_order_id bigint, p_doc jsonb,
  p_expected_revision timestamptz
) returns boolean language plpgsql security definer set search_path = public, pg_temp as $$
declare v_order public.orders%rowtype;
begin
  select * into v_order from public.orders
    where id = p_order_id and store_id = p_store_id for update;
  if not found then raise exception 'Pedido não encontrado'; end if;
  if v_order.updated_at is distinct from p_expected_revision then
    raise exception 'O pedido mudou. Atualize e tente novamente';
  end if;
  if v_order.status = 'cancelado' then return false; end if;
  if p_doc->>'cancelado' is distinct from 'true' or
     coalesce(p_doc->>'id', 'o' || p_order_id::text) <> 'o' || p_order_id::text then
    raise exception 'Cancelamento inválido';
  end if;
  update public.orders set doc = p_doc, status = 'cancelado',
    pay_status = case when v_order.pay_status = 'pago'
      then 'pago'::public.pay_status else 'expirado'::public.pay_status end,
    updated_at = clock_timestamp()
    where id = p_order_id;
  if v_order.status <> 'cancelado' and v_order.cart is not null and
     jsonb_array_length(v_order.cart) > 0 then
    perform public.mv_adjust_stock(p_store_id, v_order.cart, true, null);
  end if;
  return true;
end $$;
revoke all on function public.mv_close_order(bigint, bigint, jsonb, timestamptz)
  from public, anon, authenticated;
grant execute on function public.mv_close_order(bigint, bigint, jsonb, timestamptz) to service_role;

-- Estas views antigas não são usadas pelo app: impedir que contornem RLS.
alter view public.public_products set (security_invoker = true);
alter view public.public_stores set (security_invoker = true);

-- Funções de trigger não precisam estar expostas como RPC ao visitante.
revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.set_owner_admin() from public, anon, authenticated;
