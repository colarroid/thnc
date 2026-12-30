-- The promises each person requested for others, so that their email address
-- brings the list back on any device. "asker" and "person" are one-way
-- fingerprints, as in promises_given. "who" is what the list calls them: the
-- name given or, without one, their email address with part of it left out.
create table if not exists public.promises_requested (
  year       smallint    not null,
  asker      text        not null check (asker ~ '^[0-9a-f]{64}$'),
  person     text        not null check (person ~ '^[0-9a-f]{64}$'),
  who        text        not null check (char_length(who) between 1 and 254),
  promise_id integer     not null,
  asked_at   timestamptz not null default now(),
  primary key (year, asker, person)
);

-- Only the site's own server (secret key) may read or write it.
alter table public.promises_requested enable row level security;
revoke all on public.promises_requested from anon, authenticated;
grant select, insert, update, delete on public.promises_requested to service_role;
