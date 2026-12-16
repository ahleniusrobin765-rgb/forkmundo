-- Cook profiles: profile picture, banner and links.
-- Run once in Supabase: Dashboard → SQL Editor → paste this file → Run. Safe to run again.
-- Pictures go in the existing public "recipe-images" bucket, in the cook's own folder (<user id>/profile/...),
-- so the storage policies from 0002 already cover them.

alter table public.profiles add column if not exists avatar_url text;
alter table public.profiles add column if not exists banner_url text;
-- Up to 6 links: [{ "label": "Instagram", "url": "https://instagram.com/..." }, ...]
alter table public.profiles add column if not exists links jsonb not null default '[]'::jsonb;

alter table public.profiles drop constraint if exists profiles_avatar_url_check;
alter table public.profiles add constraint profiles_avatar_url_check
  check (avatar_url is null or (avatar_url ~ '^https://' and char_length(avatar_url) <= 500));

alter table public.profiles drop constraint if exists profiles_banner_url_check;
alter table public.profiles add constraint profiles_banner_url_check
  check (banner_url is null or (banner_url ~ '^https://' and char_length(banner_url) <= 500));

alter table public.profiles drop constraint if exists profiles_links_check;
alter table public.profiles add constraint profiles_links_check
  check (jsonb_typeof(links) = 'array' and jsonb_array_length(links) <= 6 and char_length(links::text) <= 3000);

-- Cooks may change these columns too (still never their own role).
grant update (username, display_name, bio, avatar_url, banner_url, links) on public.profiles to authenticated;
