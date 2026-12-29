-- People who say they are coming, from the Plan Your Visit page. Read them in
-- the Supabase dashboard: Table Editor, visits.
create table public.visits (
  id       bigint generated always as identity primary key,
  sent_at  timestamptz not null default now(),
  visit_on date        not null,
  service  text        not null check (char_length(service) between 1 and 120),
  name     text        not null check (char_length(name) between 1 and 120),
  email    text        not null check (char_length(email) between 3 and 254),
  phone    text        check (char_length(phone) between 1 and 40),
  party    text        not null check (party in ('Just me', 'Me and one other', 'My family, with children', 'A group')),
  message  text        check (char_length(message) between 1 and 2000)
);

-- Only the site's own server (secret key) may read or write it.
alter table public.visits enable row level security;
revoke all on public.visits from anon, authenticated;
grant select, insert on public.visits to service_role;
