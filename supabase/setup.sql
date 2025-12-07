-- Supabase quick-setup for Privy Plate
-- Run this in the Supabase SQL editor or via: supabase db execute --file supabase/setup.sql

-- Profiles table (synced from Privy user)
create table if not exists public.profiles (
  id text primary key,
  email text,
  wallet_address text,
  name text,
  updated_at timestamp with time zone default now()
);

alter table public.profiles enable row level security;

-- Open policies for MVP; tighten for production.
do $$
begin
  if not exists (select 1 from pg_policies where policyname = 'Profiles select all') then
    create policy "Profiles select all" on public.profiles
      for select using (true);
  end if;
  if not exists (select 1 from pg_policies where policyname = 'Profiles insert all') then
    create policy "Profiles insert all" on public.profiles
      for insert with check (true);
  end if;
  if not exists (select 1 from pg_policies where policyname = 'Profiles update all') then
    create policy "Profiles update all" on public.profiles
      for update using (true) with check (true);
  end if;
end$$;

-- Notes demo table
create table if not exists public.notes (
  id bigserial primary key,
  content text,
  created_at timestamp with time zone default timezone('utc', now()),
  user_id text references public.profiles (id)
);

alter table public.notes enable row level security;

-- Open policies for MVP; tighten for production.
do $$
begin
  if not exists (select 1 from pg_policies where policyname = 'Notes select all') then
    create policy "Notes select all" on public.notes
      for select using (true);
  end if;
  if not exists (select 1 from pg_policies where policyname = 'Notes insert all') then
    create policy "Notes insert all" on public.notes
      for insert with check (true);
  end if;
end$$;

comment on table public.profiles is 'Privy users synced into Supabase';
comment on table public.notes is 'Demo notes used by the Vite sample UI';

