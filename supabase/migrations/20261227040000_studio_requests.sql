create table public.studio_requests(
 id serial primary key, store_id integer not null references public.stores(id) on delete cascade,
 author uuid not null, created_at timestamptz not null default now(),
 shop text not null, kind text not null check(kind in ('burger','pizza','sushi')),
 stage text not null, title text not null, price integer not null check(price between 0 and 1000000),
 priority boolean not null default false, status text not null default 'Em análise',
 details text not null default '', reference_photo text, artwork text,
 messages jsonb not null default '[]', rev integer not null default 0
);
create index studio_requests_shop on public.studio_requests(store_id,created_at desc);
alter table public.studio_requests enable row level security;
revoke all on public.studio_requests from public,anon,authenticated;
grant select,insert,update on public.studio_requests to service_role;
grant usage,select on sequence public.studio_requests_id_seq to service_role;
create function public.studio_limit() returns trigger language plpgsql set search_path='' as $$
begin
 perform pg_advisory_xact_lock(85421,new.store_id);
 if (select count(*) from public.studio_requests where store_id=new.store_id and created_at >= (date_trunc('month',now() at time zone 'America/Bahia') at time zone 'America/Bahia')) >= (case when new.priority then 6 else 2 end)
 then raise exception 'studio_limit'; end if;
 return new;
end $$;
create trigger studio_limit before insert on public.studio_requests for each row execute function public.studio_limit();
create function public.studio_release(rid integer,expected integer,photo text)
returns boolean language plpgsql set search_path='' as $$
declare r public.studio_requests; cfg jsonb; stages jsonb; item jsonb; idx int; found_stage int:=0;
begin
 select * into r from public.studio_requests where id=rid and rev=expected and status<>'Adicionado' for update;
 if not found or photo is null or length(photo)<20 then return false; end if;
 select config into cfg from public.stores where id=r.store_id and owner_id=r.author for update;
 stages=cfg#>array['bancadas',r.kind,'etapas'];
 if stages is null or jsonb_typeof(stages)<>'array' then return false; end if;
 item=jsonb_build_object('r','x:'||rid,'n',r.title,'p',r.price,'off',false,'img','');
 for idx in 0..jsonb_array_length(stages)-1 loop
  if (stages->idx->>'id')=r.stage or (r.kind='pizza' and stages->idx->>'id' in ('q0','q1','q2','q3')) then
   if jsonb_array_length(stages->idx->'ops')>=180 then return false; end if;
   stages=jsonb_insert(stages,array[idx::text,'ops','-1'],item,true);
   found_stage=found_stage+1;
  end if;
 end loop;
 if found_stage<>(case when r.kind='pizza' then 4 else 1 end) then return false; end if;
 update public.stores set config=jsonb_set(cfg,array['bancadas',r.kind,'etapas'],stages),updated_at=clock_timestamp() where id=r.store_id;
 update public.studio_requests set status='Adicionado',artwork=photo,rev=rev+1 where id=rid;
 return true;
end $$;
revoke all on function public.studio_release(integer,integer,text) from public,anon,authenticated;
grant execute on function public.studio_release(integer,integer,text) to service_role;