-- Forkmundo: "Cooked for real" on the recipe pages: visitors' photos, stars and real cooking times.
-- Run once in Supabase: Dashboard → SQL Editor → paste this file → Run. Safe to run again.
-- Until it has run, the recipe pages look as before (see lib/cooked.ts).

create table if not exists public.cooked (
  id uuid primary key default gen_random_uuid(),
  recipe_id text not null check (char_length(recipe_id) between 1 and 200),
  locale text not null check (locale in ('en', 'es', 'fr', 'de')),
  name text not null check (char_length(name) between 1 and 40),
  stars smallint not null check (stars between 1 and 5),
  minutes smallint check (minutes between 1 and 2880),
  comment text check (char_length(comment) between 1 and 240),
  -- File name in the bucket below.
  photo text check (photo ~ '^[0-9a-f-]{36}\.jpg$'),
  -- One-way code of a random key that only the visitor's own browser has, different for every recipe. It allows one
  -- entry per recipe and lets the visitor take it back. It says nothing about who they are.
  owner text not null check (char_length(owner) = 64),
  -- Nothing shows before an editor has looked at it.
  approved boolean not null default false,
  created_at timestamptz not null default now(),
  unique (recipe_id, owner)
);

-- Visitors read what is approved, and never the owner code. Only the server writes, with the service role key.
alter table public.cooked enable row level security;
revoke all on public.cooked from anon, authenticated;
grant select (id, recipe_id, locale, name, stars, minutes, comment, photo, approved, created_at) on public.cooked to anon, authenticated;
grant all on public.cooked to service_role;

drop policy if exists "Approved dishes are public" on public.cooked;
create policy "Approved dishes are public" on public.cooked
  for select to anon, authenticated using (approved);

-- The photos. Anyone with the address can see one, and the address is given out when the photo is approved.
-- There are no policies for this bucket, so nobody but the server can add, list or delete.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('cooked', 'cooked', true, 1048576, array['image/jpeg'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;
