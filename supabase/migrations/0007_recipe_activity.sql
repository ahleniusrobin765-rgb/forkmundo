-- Forkmundo: counts what visitors open, save and cook, for "Popular this week" and "Most saved" on the explore page.
-- Run once in Supabase: Dashboard → SQL Editor → paste this file → Run. Safe to run again.
-- Until it has run, nothing is counted and those two lists stay hidden (see lib/activity.ts).

-- Totals per recipe and day. Nothing here says who did what.
create table if not exists public.recipe_activity (
  recipe_id text not null check (char_length(recipe_id) <= 200),
  day date not null default (now() at time zone 'utc')::date,
  views integer not null default 0,
  saves integer not null default 0,
  cooks integer not null default 0,
  primary key (recipe_id, day)
);

-- Keeps one visitor from counting twice in a day. visitor is a one-way code that changes every day, never an
-- address. Rows older than two days are cleared now and then.
create table if not exists public.recipe_activity_seen (
  day date not null default (now() at time zone 'utc')::date,
  visitor text not null check (char_length(visitor) <= 64),
  recipe_id text not null check (char_length(recipe_id) <= 200),
  kind text not null check (kind in ('view', 'save', 'cook')),
  primary key (day, visitor, recipe_id, kind)
);

-- Nobody reads or writes the tables directly; only the two functions below touch them.
alter table public.recipe_activity enable row level security;
alter table public.recipe_activity_seen enable row level security;
revoke all on public.recipe_activity from anon, authenticated;
revoke all on public.recipe_activity_seen from anon, authenticated;

create or replace function public.recipe_activity_add(p_recipe text, p_kind text, p_visitor text)
returns void language plpgsql volatile security definer set search_path = public as $$
declare
  d date := (now() at time zone 'utc')::date;
begin
  if p_recipe is null or p_recipe = '' or char_length(p_recipe) > 200
     or p_visitor is null or p_visitor = '' or char_length(p_visitor) > 64
     or p_kind is null or p_kind not in ('view', 'save', 'cook') then
    return;
  end if;
  insert into public.recipe_activity_seen (day, visitor, recipe_id, kind) values (d, p_visitor, p_recipe, p_kind)
  on conflict do nothing;
  if not found then
    return;
  end if;
  insert into public.recipe_activity (recipe_id, day, views, saves, cooks)
  values (p_recipe, d, (p_kind = 'view')::int, (p_kind = 'save')::int, (p_kind = 'cook')::int)
  on conflict (recipe_id, day) do update set
    views = public.recipe_activity.views + excluded.views,
    saves = public.recipe_activity.saves + excluded.saves,
    cooks = public.recipe_activity.cooks + excluded.cooks;
  if random() < 0.02 then
    delete from public.recipe_activity_seen where day < d - 2;
  end if;
end;
$$;

-- Points for the last 7 days (open 1, cook 3, save 5) and all-time saves, per recipe.
create or replace function public.recipe_activity_summary()
returns table (recipe_id text, week bigint, saves bigint)
language sql stable security definer set search_path = public as $$
  select a.recipe_id,
         coalesce(sum(a.views + 3 * a.cooks + 5 * a.saves) filter (where a.day > (now() at time zone 'utc')::date - 7), 0)::bigint,
         sum(a.saves)::bigint
  from public.recipe_activity a
  group by a.recipe_id
  order by 2 desc, 3 desc
  limit 1000;
$$;

revoke all on function public.recipe_activity_add(text, text, text) from public;
revoke all on function public.recipe_activity_summary() from public;
grant execute on function public.recipe_activity_add(text, text, text) to anon, authenticated;
grant execute on function public.recipe_activity_summary() to anon, authenticated;
