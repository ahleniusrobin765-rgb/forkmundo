-- Forkmundo: daily limits for the visitors' AI tools ("Change this recipe with AI").
-- Run once in Supabase: Dashboard → SQL Editor → paste this file → Run. Safe to run again.
-- Until it has run, the site counts in each server's memory instead (see lib/quota.ts).

create table if not exists public.ai_quota (
  -- What is counted, e.g. "adapt:<daily one-way hash of the visitor's address>". Never a raw address.
  bucket text not null check (char_length(bucket) <= 100),
  day date not null default (now() at time zone 'utc')::date,
  used integer not null default 0,
  primary key (bucket, day)
);

-- Nobody reads or writes the table directly; only the function below touches it.
alter table public.ai_quota enable row level security;
revoke all on public.ai_quota from anon, authenticated;

-- Counts one use of p_bucket today. Returns false once more than p_limit uses were counted.
-- Rows older than two days are cleared now and then.
create or replace function public.ai_quota_take(p_bucket text, p_limit integer)
returns boolean language plpgsql volatile security definer set search_path = public as $$
declare
  n integer;
  d date := (now() at time zone 'utc')::date;
begin
  if p_bucket is null or char_length(p_bucket) > 100 or p_limit is null or p_limit < 1 then
    return false;
  end if;
  insert into public.ai_quota (bucket, day, used) values (p_bucket, d, 1)
  on conflict (bucket, day) do update set used = public.ai_quota.used + 1
  returning used into n;
  if random() < 0.02 then
    delete from public.ai_quota where day < d - 2;
  end if;
  return n <= p_limit;
end;
$$;

revoke all on function public.ai_quota_take(text, integer) from public;
grant execute on function public.ai_quota_take(text, integer) to anon, authenticated;
