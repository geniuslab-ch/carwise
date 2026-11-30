-- CarWise — Supabase schema (Postgres). Apply with: supabase db push  (or paste into the SQL editor)

-- Leads: every lead stores the consent text version it was given under (nLPD/nDSG).
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  type text not null check (type in ('results_email','inspection','insurance','partner','waitlist','report')),
  email text not null,
  name text, phone text, canton text, company text,
  consent boolean not null,
  consent_text_version text not null,
  context jsonb,
  partner_id uuid,
  status text not null default 'new' check (status in ('new','sent_to_partner','converted','rejected'))
);
alter table public.leads enable row level security; -- no public policies: only the service role writes/reads

-- Vehicle reference data (replaces src/data/vehicles.ts when moving off the static dataset)
create table if not exists public.models (
  slug text primary key, make text not null, model text not null, generation text, body text, fuel text,
  production int4range, recommended_years int4range, data_version text not null
);
create table if not exists public.engines (
  id uuid primary key default gen_random_uuid(), model_slug text references public.models(slug),
  name text not null, gearbox text, recommended boolean default false, avoid boolean default false,
  known_issues jsonb default '[]'
);
-- Every number carries its provenance and licence.
create table if not exists public.reliability_signals (
  id uuid primary key default gen_random_uuid(), model_slug text references public.models(slug),
  source text not null, licence text not null, metric text not null, value numeric not null,
  observed_on date, provenance text not null check (provenance in ('verified','estimate','editorial'))
);
-- Our own price dataset, grown from anonymised deal checks (user-entered, flagged unverified).
create table if not exists public.price_observations (
  id uuid primary key default gen_random_uuid(), created_at timestamptz default now(),
  model_slug text references public.models(slug), year int, km int, price_chf int, canton text,
  source text not null default 'deal_check', verified boolean not null default false
);
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(), created_at timestamptz default now(),
  stripe_session_id text unique, plan text not null, amount_chf numeric not null, email text, context jsonb,
  fulfilled_at timestamptz
);
alter table public.models enable row level security;
create policy "models are public" on public.models for select using (true);
alter table public.engines enable row level security;
create policy "engines are public" on public.engines for select using (true);
alter table public.reliability_signals enable row level security;
alter table public.price_observations enable row level security;
alter table public.orders enable row level security;
