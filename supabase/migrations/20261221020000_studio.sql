-- Apply once before enabling the new application. All writes use server credentials.
create table public.mp_studio(
 store_id int primary key references public.stores on delete cascade,
 revision int not null default 1, settings jsonb not null default '{}'
);
create table public.mp_movements(
 store_id int references public.stores on delete cascade, order_id int primary key,
 phone text not null, usage_map jsonb not null, points int default 0, credit int default 0,
 active boolean not null default true, awarded boolean not null default false
);
create table public.mp_rewards(
 store_id int references public.stores on delete cascade, code text primary key,
 phone text not null, kind text not null, amount int not null check(amount>0),
 points int not null, credit int not null, birthday_year int, used_by int,
 unique(store_id,phone,birthday_year)
);
create index mp_balance on public.mp_movements(store_id,phone);
create index mp_spent on public.mp_rewards(store_id,phone);
alter table public.mp_studio enable row level security;
alter table public.mp_movements enable row level security;
alter table public.mp_rewards enable row level security;
revoke all on public.mp_studio,public.mp_movements,public.mp_rewards from public,anon,authenticated;
grant select,insert,update on public.mp_studio,public.mp_movements,public.mp_rewards to service_role;
alter table public.orders add column mp_attempt uuid;
create unique index mp_once on public.orders(store_id,mp_attempt) where mp_attempt is not null;

create function public.mp_capture() returns trigger language plpgsql security definer set search_path='' as $$
declare cfg jsonb; used jsonb; stocks jsonb; change_row record; tel text; qty numeric;
 valid_order boolean; was_active boolean; club jsonb; voucher public.mp_rewards;
begin
 if tg_op='UPDATE' and old.status=new.status and old.pay_status=new.pay_status then return new; end if;
 select settings into cfg from public.mp_studio where store_id=new.store_id for update;
 if not found then return new; end if;
 tel:=regexp_replace(coalesce(new.customer_phone,''),'^55([0-9]{10,11})$','\1');
 valid_order:=new.status::text<>'cancelado' and new.pay_status::text not in ('expirado','cancelado');
 stocks:=coalesce(cfg->'stock','{}');
 if tg_op='INSERT' then
   select coalesce(jsonb_object_agg(id,amt),'{}') into used from (
    select r.key id, sum(r.value::numeric * coalesce((item->>'gramas')::numeric/1000,nullif((item->>'qtd')::numeric,0),(item->>'quantity')::numeric,1)) amt
    from jsonb_array_elements(coalesce(new.doc->'itens',new.items,'[]')) item
    cross join lateral jsonb_each_text(coalesce(cfg->'recipes'->(coalesce(item->>'pid','p'||(item->>'productId'))),'{}')) r
    group by r.key) u;
   insert into public.mp_movements(store_id,order_id,phone,usage_map,active) values(new.store_id,new.id,tel,used,false);
 end if;
 select usage_map,active into used,was_active from public.mp_movements where order_id=new.id;
 if not found then return new; end if;
 if valid_order<>was_active then
   for change_row in select * from jsonb_each_text(used) loop
     qty:=(stocks->change_row.key->>'qty')::numeric + (case when valid_order then -1 else 1 end)*change_row.value::numeric;
     if qty is null or (qty<0 and tg_op='INSERT') then raise exception 'MP_STOCK'; end if;
     stocks:=jsonb_set(stocks,array[change_row.key,'qty'],to_jsonb(qty));
   end loop;
   if used<>'{}' then update public.mp_studio set settings=jsonb_set(cfg,'{stock}',stocks),revision=revision+1 where store_id=new.store_id; end if;
   if new.coupon_code like 'MPX%' then
     select * into voucher from public.mp_rewards where store_id=new.store_id and code=new.coupon_code for update;
     if not found or voucher.phone<>tel or (valid_order and voucher.used_by is not null and voucher.used_by<>new.id) then raise exception 'MP_VOUCHER'; end if;
     update public.mp_rewards set used_by=case when valid_order then new.id else null end where code=new.coupon_code and (used_by is null or used_by=new.id);
   end if;
   update public.mp_movements set active=valid_order where order_id=new.id;
 end if;
 club:=cfg->'club';
 if valid_order and new.pay_status::text='pago' and new.status::text='concluido' and (club->>'on')::boolean and length(tel)>=10 then
   update public.mp_movements set awarded=true,points=floor(new.total_cents/100.0*(club->>'rate')::numeric),
   credit=floor(new.total_cents*(club->>'cash')::numeric/100) where order_id=new.id and not awarded;
 end if;
 return new;
end $$;
revoke all on function public.mp_capture() from public,anon,authenticated;
create trigger mp_capture_order after insert or update of pay_status,status on public.orders for each row execute function public.mp_capture();

create function public.mp_reward(s int,tel text,mode text,v text) returns void language plpgsql security definer set search_path='' as $$
declare club jsonb; pts int:=0; cash int:=0; val int; yr int; d date:=(now() at time zone 'America/Bahia')::date;
begin
 select settings->'club' into club from public.mp_studio where store_id=s for update;
 if (club->>'on')::boolean is not true or tel !~ '^[0-9]{10,11}$' then raise exception 'MP_CLUB'; end if;
 if mode='points' then pts:=(club->>'threshold')::int; val:=(club->>'prize')::int;
 elsif mode='credit' then
 select coalesce(sum(credit),0) into cash from public.mp_movements where store_id=s and phone=tel and active;
 cash:=cash-(select coalesce(sum(credit),0) from public.mp_rewards where store_id=s and phone=tel);
 val:=cash;
 elsif mode='birthday' then
 yr:=extract(year from d); val:=(club->>'gift')::int;
 if not exists(select from public.orders where store_id=s and regexp_replace(customer_phone,'^55([0-9]{10,11})$','\1')=tel and pay_status='pago' and status='concluido' and right(doc->>'nascimento',5)=to_char(d,'MM-DD')) then raise exception 'MP_DATE'; end if;
 else raise exception 'MP_MODE'; end if;
 if val<=0 or (pts>0 and pts+(select coalesce(sum(points),0) from public.mp_rewards where store_id=s and phone=tel)>(select coalesce(sum(points),0) from public.mp_movements where store_id=s and phone=tel and active)) then raise exception 'MP_BALANCE'; end if;
 insert into public.mp_rewards(store_id,phone,kind,amount,points,credit,birthday_year,code) values(s,tel,mode,val,pts,cash,yr,v);
end $$;

create function public.mp_cash(s int, op text, amount int, note text, expected int) returns void language plpgsql security definer set search_path='' as $$
declare current_id int;
begin
 perform pg_advisory_xact_lock(7781,s);
 select id into current_id from public.cash_sessions where store_id=s and closed_at is null for update;
 if current_id is distinct from expected then raise exception 'MP_SESSION'; end if;
 if op='open' and current_id is null then
  insert into public.cash_sessions(store_id,opening_cents) values(s,amount) returning id into current_id;
  update public.orders set cash_session_id=current_id where store_id=s and cash_session_id is null and pay_status='pago' and paid_at>=date_trunc('day',now(),'America/Bahia');
 elsif op='close' and current_id is not null then
  update public.cash_sessions set closed_at=now(),counted_cents=amount,notes=note where id=current_id;
 elsif op in ('sangria','suprimento') and current_id is not null and amount>0 then
  insert into public.cash_moves(session_id,store_id,kind,amount_cents,note) values(current_id,s,(jsonb_populate_record(null::public.cash_moves,jsonb_build_object('kind',op))).kind,amount,note);
 else raise exception 'MP_SESSION'; end if;
end $$;
revoke all on function public.mp_cash(int,text,int,text,int),public.mp_reward(int,text,text,text) from public,anon,authenticated;
grant execute on function public.mp_cash(int,text,int,text,int),public.mp_reward(int,text,text,text) to service_role;
