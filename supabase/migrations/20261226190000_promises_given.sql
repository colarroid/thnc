-- Which promise each person was given, one per year. "person" is a one-way
-- fingerprint of their email address; the address itself is never stored.
create table public.promises_given (
  year       smallint    not null,
  person     text        not null check (person ~ '^[0-9a-f]{64}$'),
  promise_id integer     not null,
  given_at   timestamptz not null default now(),
  primary key (year, person)
);

-- Only the site's own server (secret key) may read or write it.
alter table public.promises_given enable row level security;
revoke all on public.promises_given from anon, authenticated;
grant select, insert, update on public.promises_given to service_role;

-- Returns this person's promise for the year, giving one if needed: a random
-- pick from the least given, so none repeats until every one has been used.
create function public.give_promise(p_year smallint, p_person text, p_ids integer[])
returns table (promise_id integer, returning_person boolean)
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_id integer;
begin
  -- One at a time per year, so two requests can't be given the same promise.
  perform pg_catalog.pg_advisory_xact_lock(727274, p_year::integer);

  select g.promise_id into v_id
  from public.promises_given g
  where g.year = p_year and g.person = p_person and g.promise_id = any (p_ids);
  if found then
    return query select v_id, true;
    return;
  end if;

  select i.id into v_id
  from unnest(p_ids) as i(id)
  left join public.promises_given g on g.year = p_year and g.promise_id = i.id
  group by i.id
  order by count(g.person), random()
  limit 1;

  if v_id is null then
    raise exception 'No promises to give';
  end if;

  insert into public.promises_given as t (year, person, promise_id)
  values (p_year, p_person, v_id)
  on conflict (year, person) do update set promise_id = excluded.promise_id;

  return query select v_id, false;
end;
$$;

revoke all on function public.give_promise(smallint, text, integer[]) from public, anon, authenticated;
grant execute on function public.give_promise(smallint, text, integer[]) to service_role;
