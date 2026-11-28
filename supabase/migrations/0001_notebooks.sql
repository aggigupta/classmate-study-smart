-- 0001_notebooks.sql
-- Creates the "notebooks" table: one row = one Classmate notebook that a student has added.
-- Run this in Supabase: SQL Editor -> New query -> paste -> Run.

create table public.notebooks (
  id         uuid primary key default gen_random_uuid(),         -- our own ID for the notebook
  code       text not null unique,                               -- the ID printed in the QR code, e.g. CM-7K3P9Q
  user_id    uuid not null default auth.uid()                    -- the student who owns it
             references auth.users (id) on delete cascade,
  subject    text not null check (char_length(subject) between 1 and 40),  -- e.g. "Physics"
  type       text not null check (type in ('notes', 'lab', 'project')),    -- decides the colour band
  created_at timestamptz not null default now()
);

-- Makes "show me MY notebooks" fast.
create index notebooks_user_id_idx on public.notebooks (user_id);

-- ROW LEVEL SECURITY (RLS): the database itself checks every request.
-- With these rules, a student can only see, add, change or delete THEIR OWN notebooks,
-- even if someone tries to cheat by calling Supabase directly.
alter table public.notebooks enable row level security;

create policy "Students can see their own notebooks"
  on public.notebooks for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Students can add notebooks for themselves"
  on public.notebooks for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Students can change their own notebooks"
  on public.notebooks for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Students can delete their own notebooks"
  on public.notebooks for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Logged-in users may use the table (the rules above still apply).
-- Visitors who are not logged in ("anon") get nothing.
revoke all on public.notebooks from anon;
grant select, insert, update, delete on public.notebooks to authenticated;
