-- Email addresses from the newsletter form in the footer. Read or export them
-- in the Supabase dashboard: Table Editor, newsletter_subscribers.
create table public.newsletter_subscribers (
  email     text        primary key check (email = lower(email) and char_length(email) between 3 and 254),
  joined_at timestamptz not null default now()
);

-- Only the site's own server (secret key) may read or write it.
alter table public.newsletter_subscribers enable row level security;
revoke all on public.newsletter_subscribers from anon, authenticated;
grant select, insert, delete on public.newsletter_subscribers to service_role;
