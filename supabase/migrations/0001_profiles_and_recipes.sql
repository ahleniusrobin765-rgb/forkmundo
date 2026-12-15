-- Forkmundo: profiles and user-created recipes.
-- Run once in Supabase: Dashboard → SQL Editor → paste this file → Run.

-- ---------------------------------------------------------------- profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text unique check (username ~ '^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$'),
  display_name text check (char_length(display_name) <= 60),
  bio text check (char_length(bio) <= 500),
  -- 'member': can write recipes; they show on the profile only and are not indexed.
  -- 'editor': recipes are listed on the site and indexed, and can use the AI tools.
  role text not null default 'member' check (role in ('member', 'editor')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "Profiles are public" on public.profiles;
create policy "Profiles are public" on public.profiles for select using (true);

drop policy if exists "Users update their own profile" on public.profiles;
create policy "Users update their own profile" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

grant select on public.profiles to anon, authenticated;

-- Users may change only these columns (never their own role).
revoke insert, update, delete on public.profiles from authenticated, anon;
grant update (username, display_name, bio) on public.profiles to authenticated;

-- A profile row is created for every new account.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id) values (new.id) on conflict do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------- recipes
create table if not exists public.recipes (
  -- Same id as a file recipe would have (the English slug). Unique across the site.
  id text primary key check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  author_id uuid not null references public.profiles (id) on delete cascade default auth.uid(),
  status text not null default 'draft' check (status in ('draft', 'published')),
  -- The recipe in the same shape as content/recipes/*.json (locales may be incomplete while draft).
  data jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists recipes_author_idx on public.recipes (author_id);
create index if not exists recipes_status_idx on public.recipes (status);

alter table public.recipes enable row level security;

grant select on public.recipes to anon;
grant select, insert, update, delete on public.recipes to authenticated;

drop policy if exists "Published recipes are public" on public.recipes;
create policy "Published recipes are public" on public.recipes
  for select using (status = 'published' or auth.uid() = author_id);

drop policy if exists "Authors insert recipes" on public.recipes;
create policy "Authors insert recipes" on public.recipes
  for insert with check (auth.uid() = author_id);

drop policy if exists "Authors update recipes" on public.recipes;
create policy "Authors update recipes" on public.recipes
  for update using (auth.uid() = author_id) with check (auth.uid() = author_id);

drop policy if exists "Authors delete recipes" on public.recipes;
create policy "Authors delete recipes" on public.recipes
  for delete using (auth.uid() = author_id);

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists recipes_touch on public.recipes;
create trigger recipes_touch before update on public.recipes
  for each row execute function public.touch_updated_at();
