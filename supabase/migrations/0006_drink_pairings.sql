-- Forkmundo: AI drink pairings ("What to drink with it") kept for every later visitor.
-- Run once in Supabase: Dashboard → SQL Editor → paste this file → Run. Safe to run again.
-- Once the first visitor's pairing for a recipe is written, it is saved here and shown to everyone after them,
-- straight in the page. Until this has run, the site keeps pairings in Vercel's cache only (see lib/drink-store.ts).

create table if not exists public.drink_pairings (
  -- The recipe's id (its English slug), the language and the recipe version the pairing was written for.
  recipe_id text not null check (char_length(recipe_id) <= 200),
  locale text not null check (locale in ('en', 'es', 'fr', 'de')),
  version text not null check (char_length(version) <= 40),
  pairing jsonb not null check (octet_length(pairing::text) <= 8000),
  created_at timestamptz not null default now(),
  primary key (recipe_id, locale, version)
);

-- Anyone may read pairings (they are shown on public pages). Only the site's server writes them, with the
-- service role key (SUPABASE_SERVICE_ROLE_KEY), which bypasses row level security; there is no write policy.
alter table public.drink_pairings enable row level security;
revoke insert, update, delete on public.drink_pairings from anon, authenticated;
grant select on public.drink_pairings to anon, authenticated;
drop policy if exists "drink pairings are public" on public.drink_pairings;
create policy "drink pairings are public" on public.drink_pairings for select using (true);
