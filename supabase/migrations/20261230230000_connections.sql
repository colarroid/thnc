-- People who want to join a group or to serve, from the Get
-- Involved page. Read them in the Supabase dashboard: Table Editor,
-- connections. Filter gender for the men's and women's groups, and
-- marital_status for the singles' and married groups.
create table if not exists public.connections (
  id             bigint generated always as identity primary key,
  sent_at        timestamptz not null default now(),
  kind           text not null check (kind in ('connect', 'serve')),
  name           text not null check (char_length(name) between 1 and 120),
  phone          text not null check (char_length(phone) between 1 and 40),
  email          text not null check (char_length(email) between 3 and 254),
  gender         text not null check (gender in ('Male', 'Female')),
  marital_status text not null check (marital_status in ('Single', 'Married')),
  -- Where they would like to serve, in their words.
  team           text check (char_length(team) between 1 and 500)
);

-- Only the site's own server (secret key) may read or write it.
alter table public.connections enable row level security;
revoke all on public.connections from anon, authenticated;
grant select, insert on public.connections to service_role;
