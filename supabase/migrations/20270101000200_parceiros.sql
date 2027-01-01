-- Tabelas privadas. Distinguir código de parceiro de crédito de lojista.
create table public.mv_parceiros(
 codigo text primary key, titular uuid not null, loja bigint, programa text not null check(programa in ('parceiro','credito')),
 estado text not null default 'pendente' check(estado in ('pendente','ativo','pausado','bloqueado')),
 aceite timestamptz not null default now(), versao integer not null default 1,
 unique(titular,programa), check(programa<>'credito' or loja is not null)
);
create table public.mv_visitas(id uuid primary key default gen_random_uuid(), codigo text references public.mv_parceiros not null, criado timestamptz not null default now());
create table public.mv_indicacoes(loja bigint primary key,codigo text references public.mv_parceiros not null,titular uuid unique not null,criado timestamptz not null default now());
create table public.mv_comissoes(
 id bigint generated always as identity primary key, codigo text references public.mv_parceiros not null,
 loja bigint references public.mv_indicacoes not null, cobranca text unique not null, parcela integer not null check(parcela between 1 and 3),
 valor integer not null, base integer not null, estado text not null default 'pendente' check(estado in ('pendente','aprovada','paga','estornada')),
 criado timestamptz not null default now(), libera timestamptz not null default (now()+interval '30 days'), referencia text,unique(loja,parcela)
);
create table public.mv_historico(id bigint generated always as identity primary key, criado timestamptz default now(),codigo text,comissao bigint,antes text,depois text,motivo text);
do $$ declare t text; begin
 foreach t in array array['mv_parceiros','mv_visitas','mv_indicacoes','mv_comissoes','mv_historico'] loop
 execute format('alter table public.%I enable row level security',t);
 execute format('revoke all on public.%I from public,authenticated,anon',t);
 execute format('grant all on public.%I to service_role',t);
 end loop;
end $$;
-- Atribuição e criação da loja na mesma transação, inclusive contra cadastros simultâneos.
create function public.mv_vinculo() returns trigger language plpgsql security definer set search_path='' as $$
declare p public.mv_parceiros;
begin
 if new.config->>'mvIndicacao' is null then return new; end if;
 select * into p from public.mv_parceiros where codigo=new.config->>'mvIndicacao' and estado='ativo';
 new.config=new.config-'mvIndicacao';
 if p.titular is not null and p.titular<>new.owner_id then
 insert into public.mv_indicacoes(loja,titular,codigo) values(new.id,new.owner_id,p.codigo) on conflict do nothing;
 end if;
 return new;
end $$;
create trigger mv_vincular before insert on public.stores for each row execute function public.mv_vinculo();
-- Vincula o período explicitamente, sem inferir mensalidade pelo preço.
alter table public.plan_payments add column mv_periodo text;
create function public.mv_comissionar() returns trigger language plpgsql security definer set search_path='' as $$
declare p public.mv_parceiros; n int;
begin
 if new.status::text in ('refunded','charged_back') then
  update public.mv_comissoes set estado='estornada' where cobranca=new.mp_payment_id::text;
  return new;
 end if;
 if new.status::text<>'approved' or new.mv_periodo is distinct from 'mensal' or new.amount_cents<=0 or new.mp_payment_id is null then return new;end if;
 perform 1 from public.mv_indicacoes where loja=new.store_id for update;
 if not found then return new;end if;
 select a.* into p from public.mv_parceiros a join public.mv_indicacoes i using(codigo) where i.loja=new.store_id;
 if p.estado<>'ativo' then return new;end if;
 select count(*)+1 into n from public.mv_comissoes where loja=new.store_id;
 if n>3 or (p.programa='credito' and n>1) then return new;end if;
 insert into public.mv_comissoes(codigo,loja,cobranca,parcela,base,valor)
 values(p.codigo,new.store_id,new.mp_payment_id::text,n,new.amount_cents,case when p.programa='credito' then 0 else round(new.amount_cents*(case when n=1 then 0.5 else 0.2 end)) end) on conflict do nothing;
 return new;
end $$;
create trigger mv_cobrou after update of status,mv_periodo on public.plan_payments for each row execute function public.mv_comissionar();
create function public.mv_revisar(cod text, item bigint, destino text, motivo text) returns void language plpgsql security definer set search_path='' as $$
declare p public.mv_parceiros; c public.mv_comissoes; anterior text;
begin
 select * into strict p from public.mv_parceiros where codigo=cod for update;
 if length(trim(coalesce(motivo,'')))<3 then raise exception 'Informe a justificativa ou a referência do repasse';end if;
 if item is null then
  anterior=p.estado;
  if destino not in ('ativo','pausado','bloqueado') then raise exception 'Estado inválido';end if;
  update public.mv_parceiros set estado=destino where codigo=cod;
 else
  select * into strict c from public.mv_comissoes where id=item and codigo=cod for update;
  anterior=c.estado;
  if destino='estornada' and anterior<>'estornada' then null;
  elsif p.estado<>'ativo' or c.libera>now() then raise exception 'Aguarde a liberação e confira o parceiro';
  elsif destino='aprovada' and anterior='pendente' then null;
  elsif destino='paga' and anterior='aprovada' then
   if p.programa='credito' then
    update public.stores set plan=case when plan::text='profissional' then plan else 'essencial' end,plan_status='ativo',
    plan_paid_until=greatest(now(),plan_paid_until)+interval '30 days'
    where id=p.loja and owner_id=p.titular and coalesce(config->'sub'->>'status','')<>'authorized';
    if not found then raise exception 'Verifique a loja e a cobrança recorrente antes de aplicar o crédito';end if;
   end if;
  else raise exception 'Transição inválida ou já registrada';end if;
  update public.mv_comissoes set estado=destino, referencia=case when destino='paga' then motivo else referencia end where id=item;
 end if;
 insert into public.mv_historico(codigo,comissao,antes,depois,motivo) values(cod,item,anterior,destino,motivo);
end $$;
revoke all on function public.mv_revisar(text,bigint,text,text) from public,anon,authenticated;
grant execute on function public.mv_revisar(text,bigint,text,text) to service_role;
revoke all on function public.mv_vinculo(),public.mv_comissionar() from public,anon,authenticated;
