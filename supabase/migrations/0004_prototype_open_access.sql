-- 0004_prototype_open_access.sql
-- PROTOTYPE MODE: no login, no password.
-- Anyone using the demo can see and add notebooks, pages and photos.
-- Use this only for a demo with sample notes. Do NOT upload private notes.
-- (To go back to "each student sees only their own notebooks", re-create the
--  policies from 0001_notebooks.sql and 0002_pages.sql and add a login again.)
-- Run this in Supabase: SQL Editor -> New query -> paste -> Run.

-- Notebooks and pages no longer need an owner.
alter table public.notebooks alter column user_id drop not null, alter column user_id drop default;
alter table public.pages     alter column user_id drop not null, alter column user_id drop default;

-- Remove the "only your own" rules...
drop policy "Students can see their own notebooks" on public.notebooks;
drop policy "Students can add notebooks for themselves" on public.notebooks;
drop policy "Students can change their own notebooks" on public.notebooks;
drop policy "Students can delete their own notebooks" on public.notebooks;
drop policy "Students can see their own pages" on public.pages;
drop policy "Students can add pages to their own notebooks" on public.pages;
drop policy "Students can change their own pages" on public.pages;
drop policy "Students can delete their own pages" on public.pages;

-- ...and allow everyone using the demo (visitors are the "anon" role).
create policy "Prototype: anyone can use notebooks"
  on public.notebooks for all to anon, authenticated using (true) with check (true);
create policy "Prototype: anyone can use pages"
  on public.pages for all to anon, authenticated using (true) with check (true);
grant select, insert, update, delete on public.notebooks, public.pages to anon;

-- Photos: anyone using the demo can add, see and delete page photos (only in this bucket).
drop policy "Students upload photos to their own folder" on storage.objects;
drop policy "Students see their own photos" on storage.objects;
drop policy "Students delete their own photos" on storage.objects;

create policy "Prototype: anyone can upload page photos"
  on storage.objects for insert to anon, authenticated with check (bucket_id = 'page-photos');
create policy "Prototype: anyone can see page photos"
  on storage.objects for select to anon, authenticated using (bucket_id = 'page-photos');
create policy "Prototype: anyone can delete page photos"
  on storage.objects for delete to anon, authenticated using (bucket_id = 'page-photos');
