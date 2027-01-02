-- Forkmundo: pages for food businesses, with their products or meals. An editor approves a page before it is public.
-- Run once in Supabase: Dashboard → SQL Editor → paste this file → Run. Safe to run again.
-- Needs touch_updated_at() from 0001 and is_editor() from 0004. Until it has run, the site has no business pages
-- and profiles look like any other cook's (see lib/businesses.ts).

create table if not exists public.businesses (
  -- One per account. The page lives on the account's profile address.
  id uuid primary key references public.profiles (id) on delete cascade default auth.uid(),
  -- About the draft: 'draft' is being written, 'pending' waits for an editor, 'approved' is what is live.
  status text not null default 'draft' check (status in ('draft', 'pending', 'approved')),
  -- What the business is writing (see lib/business.ts for the shape).
  draft jsonb not null check (jsonb_typeof(draft) = 'object' and octet_length(draft::text) <= 24000),
  -- What visitors see: the last version an editor approved. It stays up while a new version waits.
  live jsonb,
  live_at timestamptz,
  -- What the editor wrote when sending the page back. Shown to its owner only.
  review_note text check (char_length(review_note) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists businesses_status_idx on public.businesses (status);

drop trigger if exists businesses_touch on public.businesses;
create trigger businesses_touch before update on public.businesses
  for each row execute function public.touch_updated_at();

alter table public.businesses enable row level security;

-- Nobody can write `live` from the browser: only review_business() below does.
revoke all on public.businesses from anon, authenticated;
grant select (id, live, live_at) on public.businesses to anon;
grant select, delete on public.businesses to authenticated;
grant insert (id, status, draft), update (status, draft) on public.businesses to authenticated;

drop policy if exists "Approved businesses are public" on public.businesses;
create policy "Approved businesses are public" on public.businesses
  for select to anon using (live is not null);

drop policy if exists "Businesses read their own" on public.businesses;
create policy "Businesses read their own" on public.businesses
  for select to authenticated using (auth.uid() = id);

-- Editors can read what waits and what is live, not drafts nobody has sent.
drop policy if exists "Editors read businesses" on public.businesses;
create policy "Editors read businesses" on public.businesses
  for select to authenticated using ((status = 'pending' or live is not null) and public.is_editor());

drop policy if exists "Businesses insert their own" on public.businesses;
create policy "Businesses insert their own" on public.businesses
  for insert to authenticated with check (auth.uid() = id and status in ('draft', 'pending'));

drop policy if exists "Businesses update their own" on public.businesses;
create policy "Businesses update their own" on public.businesses
  for update to authenticated using (auth.uid() = id) with check (auth.uid() = id and status in ('draft', 'pending'));

drop policy if exists "Businesses delete their own" on public.businesses;
create policy "Businesses delete their own" on public.businesses
  for delete to authenticated using (auth.uid() = id);

-- 'approve' puts the waiting version on the site, 'send_back' returns it with a note, 'take_down' removes the page.
-- p_seen is the updated_at the editor was looking at: false is returned, and nothing changes, if the business has
-- changed something since.
create or replace function public.review_business(p_id uuid, p_seen timestamptz, p_action text, p_note text default null)
returns boolean language plpgsql volatile security definer set search_path = public as $$
begin
  if not public.is_editor() then
    raise exception 'Only editors can review businesses.' using errcode = '42501';
  end if;
  if p_action = 'approve' then
    update public.businesses set live = draft, live_at = now(), status = 'approved', review_note = null
    where id = p_id and status = 'pending' and updated_at = p_seen;
  elsif p_action = 'send_back' then
    update public.businesses set status = 'draft', review_note = nullif(btrim(p_note), '')
    where id = p_id and status = 'pending' and updated_at = p_seen;
  elsif p_action = 'take_down' then
    update public.businesses set live = null, live_at = null, status = 'draft', review_note = nullif(btrim(p_note), '')
    where id = p_id and live is not null and updated_at = p_seen;
  else
    raise exception 'Unknown action.' using errcode = '22023';
  end if;
  return found;
end;
$$;

revoke all on function public.review_business(uuid, timestamptz, text, text) from public, anon;
grant execute on function public.review_business(uuid, timestamptz, text, text) to authenticated;
