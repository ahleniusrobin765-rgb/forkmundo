-- Forkmundo: recipes by members wait for an editor's approval before they are public.
-- Run once in Supabase: Dashboard → SQL Editor → paste this file → Run. Safe to run again.
-- Needs is_editor() from 0004_blog_posts.sql. Recipes that are already published stay published.

alter table public.recipes drop constraint if exists recipes_status_check;
alter table public.recipes add constraint recipes_status_check check (status in ('draft', 'pending', 'published'));

-- What the editor wrote when sending a recipe back. Shown to its author only.
alter table public.recipes add column if not exists review_note text check (char_length(review_note) <= 1000);

-- Visitors read published recipes only, and never the note.
revoke select on public.recipes from anon;
grant select (id, author_id, status, data, created_at, updated_at) on public.recipes to anon;

-- The rule itself lives in the database, so it holds however the recipe is saved. When a member publishes a recipe,
-- or changes one that is published, it is put in the queue instead. Editors publish directly.
-- auth.uid() is null in the SQL editor and for the service role, which are trusted.
create or replace function public.recipes_require_review()
returns trigger language plpgsql set search_path = public as $$
begin
  if auth.uid() is null or public.is_editor() then
    if new.status <> 'draft' then
      new.review_note = null;
    end if;
    return new;
  end if;

  new.review_note = case when tg_op = 'UPDATE' and new.status = 'draft' then old.review_note end;
  if new.status = 'published' then
    if tg_op = 'UPDATE' and old.status = 'published' and new.id = old.id and new.data = old.data then
      return new;
    end if;
    new.status = 'pending';
  end if;
  return new;
end;
$$;

drop trigger if exists recipes_review on public.recipes;
create trigger recipes_review before insert or update on public.recipes
  for each row execute function public.recipes_require_review();

-- Editors can read what is waiting, not other people's drafts.
drop policy if exists "Editors read pending recipes" on public.recipes;
create policy "Editors read pending recipes" on public.recipes
  for select to authenticated using (status = 'pending' and public.is_editor());

-- Approve a waiting recipe, or send it back to its author as a draft with a note.
-- p_seen is the updated_at the editor was looking at: false is returned, and nothing changes, if the recipe
-- has been edited, withdrawn or reviewed since.
create or replace function public.review_recipe(p_id text, p_seen timestamptz, p_approve boolean, p_note text default null)
returns boolean language plpgsql volatile security definer set search_path = public as $$
begin
  if not public.is_editor() then
    raise exception 'Only editors can review recipes.' using errcode = '42501';
  end if;
  if p_approve is null then
    raise exception 'Approve or send back?' using errcode = '22004';
  end if;
  update public.recipes set
    status = case when p_approve then 'published' else 'draft' end,
    review_note = case when p_approve then null else nullif(btrim(p_note), '') end,
    data = case when p_approve
      then jsonb_set(data, '{published}', to_jsonb(to_char(now() at time zone 'utc', 'YYYY-MM-DD')))
      else data end
  where id = p_id and status = 'pending' and updated_at = p_seen;
  return found;
end;
$$;

revoke all on function public.review_recipe(text, timestamptz, boolean, text) from public, anon;
grant execute on function public.review_recipe(text, timestamptz, boolean, text) to authenticated;

-- An approved photo must stay the approved photo. The studio gives every upload a new address and never overwrites
-- or deletes one, so cooks do not need these rights (from 0002_recipe_images.sql).
drop policy if exists "recipe images: owners update" on storage.objects;
drop policy if exists "recipe images: owners delete" on storage.objects;
