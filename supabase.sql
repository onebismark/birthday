-- Birthday wishes table.
-- Paste all of this into Supabase → SQL Editor → New query, then press Run.

create table if not exists public.wishes (
  id          bigint generated always as identity primary key,
  name        text not null check (char_length(name) between 1 and 40),
  message     text not null check (char_length(message) between 1 and 280),
  approved    boolean not null default false,
  created_at  timestamptz not null default now()
);

alter table public.wishes enable row level security;

-- Visitors can send a wish, but can't approve their own
drop policy if exists "Anyone can send a wish" on public.wishes;
create policy "Anyone can send a wish"
  on public.wishes for insert
  to anon
  with check (approved = false);

-- Visitors can only read wishes you've approved
drop policy if exists "Anyone can read approved wishes" on public.wishes;
create policy "Anyone can read approved wishes"
  on public.wishes for select
  to anon
  using (approved = true);

grant insert (name, message) on public.wishes to anon;
grant select on public.wishes to anon;

-- To approve a wish: Table Editor → wishes → tick "approved" on that row.
-- To remove one: select the row → Delete.
