-- Automação de WhatsApp (Cloud API oficial da Meta) por loja.
-- Acesso apenas pelo servidor (service_role): RLS ligado e sem policies públicas.
-- O token da Meta fica criptografado (AES-GCM) em access_token_enc; nunca em config pública.

create table if not exists public.whatsapp_connections (
  id bigint generated always as identity primary key,
  store_id integer not null unique references public.stores(id) on delete cascade,
  phone_number_id text not null unique,
  waba_id text,
  display_phone_number text,
  access_token_enc text,
  active boolean not null default false,
  settings jsonb not null default '{}'::jsonb,
  last_error text,
  last_verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.whatsapp_conversations (
  id bigint generated always as identity primary key,
  store_id integer not null references public.stores(id) on delete cascade,
  connection_id bigint references public.whatsapp_connections(id) on delete set null,
  customer_phone text not null,
  customer_name text,
  state text not null default 'bot' check (state in ('bot','human','opted_out')),
  opted_out_at timestamptz,
  human_since timestamptz,
  last_inbound_at timestamptz,
  last_outbound_at timestamptz,
  followup_sent_at timestamptz,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (store_id, customer_phone)
);
create index if not exists whatsapp_conversations_store_idx
  on public.whatsapp_conversations (store_id, last_inbound_at desc);

create table if not exists public.whatsapp_messages (
  id bigint generated always as identity primary key,
  store_id integer not null references public.stores(id) on delete cascade,
  conversation_id bigint references public.whatsapp_conversations(id) on delete cascade,
  direction text not null check (direction in ('inbound','outbound')),
  wa_message_id text,
  message_type text not null default 'text',
  body text,
  status text,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
-- Idempotência do webhook: a Meta pode reenviar o mesmo evento.
create unique index if not exists whatsapp_messages_wa_id_uidx
  on public.whatsapp_messages (wa_message_id) where wa_message_id is not null;
create index if not exists whatsapp_messages_conversation_idx
  on public.whatsapp_messages (conversation_id, created_at desc);

create table if not exists public.whatsapp_outbox (
  id bigint generated always as identity primary key,
  store_id integer not null references public.stores(id) on delete cascade,
  connection_id bigint references public.whatsapp_connections(id) on delete cascade,
  conversation_id bigint references public.whatsapp_conversations(id) on delete set null,
  order_id integer references public.orders(id) on delete set null,
  kind text not null,
  dedupe_key text not null unique,
  recipient_phone text not null,
  payload jsonb not null default '{}'::jsonb,
  status text not null default 'pending' check (status in ('pending','processing','sent','failed','cancelled')),
  attempts integer not null default 0,
  max_attempts integer not null default 5,
  next_attempt_at timestamptz not null default now(),
  locked_at timestamptz,
  sent_at timestamptz,
  wa_message_id text,
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists whatsapp_outbox_due_idx
  on public.whatsapp_outbox (status, next_attempt_at) where status in ('pending','processing');
create index if not exists whatsapp_outbox_store_idx
  on public.whatsapp_outbox (store_id, created_at desc);

alter table public.whatsapp_connections enable row level security;
alter table public.whatsapp_conversations enable row level security;
alter table public.whatsapp_messages enable row level security;
alter table public.whatsapp_outbox enable row level security;

revoke all on public.whatsapp_connections from public, anon, authenticated;
revoke all on public.whatsapp_conversations from public, anon, authenticated;
revoke all on public.whatsapp_messages from public, anon, authenticated;
revoke all on public.whatsapp_outbox from public, anon, authenticated;
