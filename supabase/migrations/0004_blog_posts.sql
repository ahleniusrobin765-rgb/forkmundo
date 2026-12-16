-- Forkmundo: blog posts, written by editors in the studio.
-- Run once in Supabase: Dashboard → SQL Editor → paste this file → Run. Safe to run again.

create table if not exists public.posts (
  -- The English slug. Unique across the blog.
  id text primary key check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  author_id uuid not null references public.profiles (id) on delete cascade default auth.uid(),
  status text not null default 'draft' check (status in ('draft', 'published')),
  -- { published, image?, hue, recipes?: [recipe ids], locales: { en: { slug, title, description, body }, es?, fr?, de? } }
  data jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists posts_author_idx on public.posts (author_id);
create index if not exists posts_status_idx on public.posts (status);

alter table public.posts enable row level security;

grant select on public.posts to anon;
grant select, insert, update, delete on public.posts to authenticated;

-- True when the signed-in user is an editor. Only editors write blog posts.
create or replace function public.is_editor()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'editor');
$$;

drop policy if exists "Published posts are public" on public.posts;
create policy "Published posts are public" on public.posts
  for select using (status = 'published' or auth.uid() = author_id);

drop policy if exists "Editors insert posts" on public.posts;
create policy "Editors insert posts" on public.posts
  for insert with check (auth.uid() = author_id and public.is_editor());

drop policy if exists "Editors update their posts" on public.posts;
create policy "Editors update their posts" on public.posts
  for update using (auth.uid() = author_id and public.is_editor())
  with check (auth.uid() = author_id and public.is_editor());

drop policy if exists "Editors delete their posts" on public.posts;
create policy "Editors delete their posts" on public.posts
  for delete using (auth.uid() = author_id and public.is_editor());

-- touch_updated_at() comes from 0001_profiles_and_recipes.sql.
drop trigger if exists posts_touch on public.posts;
create trigger posts_touch before update on public.posts
  for each row execute function public.touch_updated_at();
