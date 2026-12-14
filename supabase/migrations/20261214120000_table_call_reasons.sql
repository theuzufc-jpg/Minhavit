-- Motivo do chamado do garçom e forma de pagamento pedida na conta (opcionais).
alter table public.table_sessions
  add column if not exists waiter_reason text check (waiter_reason is null or waiter_reason in ('pedido','agua','talheres','ajuda')),
  add column if not exists bill_method text check (bill_method is null or bill_method in ('pix','cartao','dinheiro'));
