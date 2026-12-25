-- Wendy’s Personal Dashboard database setup
-- Supabase Dashboard → SQL Editor → New query → paste and Run.
create table if not exists public.entries (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 title text not null,
 content text not null default '',
 category text not null check (category in ('work','study','sport','life')),
 entry_date date not null default current_date,
 completed boolean not null default false,
 created_at timestamptz not null default now()
);
alter table public.entries enable row level security;
drop policy if exists "Users can view own entries" on public.entries;
create policy "Users can view own entries" on public.entries for select to authenticated using (auth.uid()=user_id);
drop policy if exists "Users can insert own entries" on public.entries;
create policy "Users can insert own entries" on public.entries for insert to authenticated with check (auth.uid()=user_id);
drop policy if exists "Users can update own entries" on public.entries;
create policy "Users can update own entries" on public.entries for update to authenticated using (auth.uid()=user_id) with check (auth.uid()=user_id);
drop policy if exists "Users can delete own entries" on public.entries;
create policy "Users can delete own entries" on public.entries for delete to authenticated using (auth.uid()=user_id);
create index if not exists entries_user_date_idx on public.entries(user_id,entry_date desc);
