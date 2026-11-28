-- 0002_pages.sql
-- 1. A private storage "bucket" (a folder in the cloud) for photos of notebook pages.
-- 2. A "pages" table: one row = one photo of one page, linked to its notebook.
-- Run this in Supabase: SQL Editor -> New query -> paste -> Run.

-- ---------- 1. Photo storage ----------
-- public = false: photos can NOT be opened by anyone with the link.
-- The app makes short-lived "signed" links (valid 1 hour) for the owner only.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('page-photos', 'page-photos', false, 10485760, array['image/jpeg', 'image/png', 'image/webp']);

-- Every photo is saved as:  <student's user id>/<notebook id>/<random id>.jpg
-- These rules let a student touch ONLY files inside their own <user id> folder.
create policy "Students upload photos to their own folder"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'page-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Students see their own photos"
  on storage.objects for select to authenticated
  using (bucket_id = 'page-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Students delete their own photos"
  on storage.objects for delete to authenticated
  using (bucket_id = 'page-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- ---------- 2. Pages table ----------
create table public.pages (
  id          uuid primary key default gen_random_uuid(),
  notebook_id uuid not null references public.notebooks (id) on delete cascade,
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  image_path  text not null unique,                 -- where the photo is in storage
  created_at  timestamptz not null default now()
);

create index pages_notebook_id_idx on public.pages (notebook_id, created_at);
create index pages_user_id_idx on public.pages (user_id);

alter table public.pages enable row level security;

create policy "Students can see their own pages"
  on public.pages for select to authenticated
  using ((select auth.uid()) = user_id);

-- You can only add a page to a notebook that is YOURS.
create policy "Students can add pages to their own notebooks"
  on public.pages for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (select 1 from public.notebooks n where n.id = notebook_id and n.user_id = (select auth.uid()))
  );

create policy "Students can change their own pages"
  on public.pages for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Students can delete their own pages"
  on public.pages for delete to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.pages from anon;
grant select, insert, update, delete on public.pages to authenticated;
