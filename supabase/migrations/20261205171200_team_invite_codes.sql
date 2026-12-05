alter table public.store_staff add column if not exists user_id uuid references auth.users(id) on delete cascade;
alter table public.store_staff add column if not exists display_name text;
alter table public.store_staff add column if not exists table_numbers integer[] not null default '{}';
create unique index if not exists store_staff_user_id_idx on public.store_staff(store_id, user_id) where user_id is not null;
create index if not exists store_staff_user_active_idx on public.store_staff(user_id) where active;
create table if not exists public.store_staff_invites (
 id bigint generated always as identity primary key,
 store_id integer not null references public.stores(id) on delete cascade,
 code_hash text not null unique check (code_hash ~ '^[0-9a-f]{64}$'),
 code_suffix text not null check (length(code_suffix)=4),
 role text not null check (role in ('cozinha','garcom','caixa','gerente')),
 table_numbers integer[] not null default '{}',
 created_at timestamptz not null default now(),
 expires_at timestamptz not null default (now() + interval '24 hours'),
 redeemed_at timestamptz,
 revoked_at timestamptz
);
create index if not exists store_staff_invites_store_idx on public.store_staff_invites(store_id, expires_at desc);
alter table public.store_staff_invites enable row level security;
revoke all on public.store_staff_invites from public,anon,authenticated;
grant select,insert,update,delete on public.store_staff_invites to service_role;
grant select,insert,update,delete on public.store_staff to service_role;

create or replace function public.mv_issue_staff_invite(
 p_store_id integer,p_owner_id uuid,p_hash text,p_suffix text,p_role text,p_table_numbers integer[]
) returns timestamptz language plpgsql security invoker set search_path=public as $$
declare v_expires_at timestamptz; v_config jsonb; v_total integer;
begin
 select config into v_config from public.stores where id=p_store_id and owner_id=p_owner_id for update;
 if not found then raise exception 'Loja não encontrada'; end if;
 v_total := case when v_config #>> '{rec,mesa,qtd}' ~ '^[0-9]{1,2}$' then (v_config #>> '{rec,mesa,qtd}')::integer else 0 end;
 if cardinality(p_table_numbers)>99 or exists(select 1 from unnest(p_table_numbers) n where n is null or n<1 or n>v_total)
  or (p_role<>'garcom' and cardinality(p_table_numbers)>0) then raise exception 'Mesas inválidas'; end if;
 if (select count(*) from public.store_staff where store_id=p_store_id and active)
   +(select count(*) from public.store_staff_invites where store_id=p_store_id and expires_at>now() and revoked_at is null and redeemed_at is null)>=30
 then raise exception 'Limite de 30 funcionários e convites pendentes por loja'; end if;
 insert into public.store_staff_invites(store_id, code_hash, code_suffix, role, table_numbers)
 values(p_store_id,p_hash,p_suffix,p_role,p_table_numbers) returning expires_at into v_expires_at;
 return v_expires_at;
end $$;
revoke all on function public.mv_issue_staff_invite(integer,uuid,text,text,text,integer[]) from public,anon,authenticated;
grant execute on function public.mv_issue_staff_invite(integer,uuid,text,text,text,integer[]) to service_role;

create or replace function public.mv_redeem_staff_invite(p_hash text,p_user_id uuid,p_name text)
returns integer language plpgsql security definer set search_path=public,pg_temp as $$
declare v_invite public.store_staff_invites%rowtype; v_owner uuid; v_store_id integer; v_email text;
begin
 select lower(email) into v_email from auth.users where id=p_user_id and email_confirmed_at is not null;
 if not found or v_email is null or length(v_email)>254 then return null; end if;
 select store_id into v_store_id from public.store_staff_invites where code_hash=p_hash;
 if not found then return null; end if;
 -- Fix lock ordering across simultaneous invites for this tenant.
 select owner_id into v_owner from public.stores where id=v_store_id for update;
 if not found or v_owner=p_user_id then return null; end if;
 select * into v_invite from public.store_staff_invites where code_hash=p_hash and store_id=v_store_id
  and revoked_at is null and redeemed_at is null and expires_at>clock_timestamp() for update;
 if not found then return null; end if;
 if exists(select 1 from public.store_staff where store_id=v_store_id and active and (user_id=p_user_id or (user_id is null and email=v_email))) then
   return v_store_id;
 end if;
 if (select count(*) from public.store_staff where store_id=v_store_id and active)>=30 then return null; end if;
 insert into public.store_staff(store_id,user_id,email,display_name,role,table_numbers,active)
 values(v_store_id,p_user_id,v_email,left(p_name,80),v_invite.role,v_invite.table_numbers,true);
 update public.store_staff_invites set redeemed_at=clock_timestamp() where id=v_invite.id;
 return v_store_id;
exception when unique_violation then
 return null;
end $$;
revoke all on function public.mv_redeem_staff_invite(text,uuid,text) from public,anon,authenticated;
grant execute on function public.mv_redeem_staff_invite(text,uuid,text) to service_role;
