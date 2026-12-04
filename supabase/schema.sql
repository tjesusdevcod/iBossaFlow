-- iBossaFlow: esquema do banco (Supabase / Postgres)
-- Rode este arquivo inteiro no SQL Editor do Supabase. Ele pode ser rodado de novo sem perder dados.

-- ---------------------------------------------------------------------------
-- Controle de acesso: apenas @bossaflow.com.br + e-mails avulsos
-- ---------------------------------------------------------------------------
create table if not exists public.allowed_emails (
  email text primary key check (email = lower(email))
);

insert into public.allowed_emails (email) values ('sj.thiago@gmail.com')
on conflict do nothing;

create or replace function public.is_allowed_email(p_email text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select p_email is not null and (
    lower(p_email) like '%@bossaflow.com.br'
    or exists (select 1 from public.allowed_emails a where a.email = lower(p_email))
  );
$$;

create or replace function public.is_allowed_user()
returns boolean
language sql
stable
as $$
  select public.is_allowed_email(auth.jwt() ->> 'email');
$$;

-- Hook "Before User Created" (Authentication > Hooks): bloqueia cadastro de e-mails fora da regra.
create or replace function public.hook_restrict_signup(event jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  if public.is_allowed_email(event -> 'user' ->> 'email') then
    return '{}'::jsonb;
  end if;
  return jsonb_build_object(
    'error', jsonb_build_object('http_code', 403, 'message', 'E-mail sem permissão de acesso ao iBossaFlow.')
  );
end;
$$;

grant execute on function public.hook_restrict_signup(jsonb) to supabase_auth_admin;
revoke execute on function public.hook_restrict_signup(jsonb) from authenticated, anon, public;
grant select on public.allowed_emails to supabase_auth_admin;

-- ---------------------------------------------------------------------------
-- Tabelas
-- ---------------------------------------------------------------------------
create table if not exists public.deals (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  company text not null,
  contact_name text,
  contact_email text,
  contact_phone text,
  value numeric(14,2) not null default 0,
  stage text not null default 'lead'
    check (stage in ('lead','reuniao','proposta','followup','ganho','lost')),
  next_follow_up date,
  notes text,
  client_id bigint,
  owner_email text default (auth.jwt() ->> 'email'),
  won_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.clients (
  id bigint generated always as identity (start with 1) primary key,
  deal_id uuid references public.deals(id) on delete set null deferrable initially deferred,
  razao_social text not null,
  nome_fantasia text,
  cnpj text,
  endereco text,
  numero text,
  complemento text,
  telefone text,
  email_cobranca text,
  prazo_pagamento integer check (prazo_pagamento is null or prazo_pagamento >= 0),
  created_at timestamptz not null default now()
);

do $$ begin
  alter table public.deals
    add constraint deals_client_fk foreign key (client_id)
    references public.clients(id) on delete set null deferrable initially deferred;
exception when duplicate_object then null; end $$;

create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  client_id bigint not null references public.clients(id) on delete cascade,
  deal_id uuid references public.deals(id) on delete set null deferrable initially deferred,
  description text not null,
  amount numeric(14,2) not null default 0,
  status text not null default 'pendente' check (status in ('pendente','aguardando','pago')),
  issue_date date,
  due_date date,
  paid_at date,
  created_at timestamptz not null default now()
);

create index if not exists deals_stage_idx on public.deals(stage);
create index if not exists invoices_status_idx on public.invoices(status);
create index if not exists invoices_client_idx on public.invoices(client_id);

-- ---------------------------------------------------------------------------
-- Regras automáticas
-- ---------------------------------------------------------------------------
create or replace function public.deals_before_write()
returns trigger
language plpgsql
as $$
declare
  v_client_id bigint;
begin
  new.updated_at := now();

  -- Ao mover para Ganho pela primeira vez: cria o cliente (ID automático)
  -- e um faturamento "Pendente de Faturamento" com o valor do negócio.
  if new.stage = 'ganho' and new.client_id is null then
    insert into public.clients (deal_id, razao_social, telefone, email_cobranca)
    values (new.id, new.company, new.contact_phone, new.contact_email)
    returning id into v_client_id;

    new.client_id := v_client_id;
    new.won_at := coalesce(new.won_at, now());

    insert into public.invoices (client_id, deal_id, description, amount, status)
    values (v_client_id, new.id, new.title, new.value, 'pendente');
  end if;

  return new;
end;
$$;

drop trigger if exists deals_before_write on public.deals;
create trigger deals_before_write
before insert or update on public.deals
for each row execute function public.deals_before_write();

-- ---------------------------------------------------------------------------
-- Segurança (RLS): só usuários autorizados leem e escrevem
-- ---------------------------------------------------------------------------
alter table public.deals enable row level security;
alter table public.clients enable row level security;
alter table public.invoices enable row level security;
alter table public.allowed_emails enable row level security;

drop policy if exists "acesso bossaflow" on public.deals;
create policy "acesso bossaflow" on public.deals
  for all to authenticated using (public.is_allowed_user()) with check (public.is_allowed_user());

drop policy if exists "acesso bossaflow" on public.clients;
create policy "acesso bossaflow" on public.clients
  for all to authenticated using (public.is_allowed_user()) with check (public.is_allowed_user());

drop policy if exists "acesso bossaflow" on public.invoices;
create policy "acesso bossaflow" on public.invoices
  for all to authenticated using (public.is_allowed_user()) with check (public.is_allowed_user());

drop policy if exists "leitura bossaflow" on public.allowed_emails;
create policy "leitura bossaflow" on public.allowed_emails
  for select to authenticated using (public.is_allowed_user());
