-- 0003_page_text.sql
-- Adds a place to keep the TEXT that Claude reads from each page photo.
-- Run this in Supabase: SQL Editor -> New query -> paste -> Run.

alter table public.pages
  add column text         text,          -- the handwriting as typed text (empty until read)
  add column text_read_at timestamptz;   -- when it was read (or last edited)

-- No new security rules needed: the rules from 0002_pages.sql already say
-- a student can only read and change their OWN pages.
