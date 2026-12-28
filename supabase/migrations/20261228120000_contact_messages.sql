-- Messages sent from the Contact Us page. Read them in the Supabase dashboard:
-- Table Editor, contact_messages.
create table public.contact_messages (
  id       bigint generated always as identity primary key,
  sent_at  timestamptz not null default now(),
  enquiry  text        not null check (enquiry in ('General', 'Events', 'Giving', 'Testimony')),
  name     text        not null check (char_length(name) between 1 and 120),
  email    text        not null check (char_length(email) between 3 and 254),
  subject  text        not null check (char_length(subject) between 1 and 200),
  message  text        not null check (char_length(message) between 1 and 5000)
);

-- Only the site's own server (secret key) may read or write it.
alter table public.contact_messages enable row level security;
revoke all on public.contact_messages from anon, authenticated;
grant select, insert on public.contact_messages to service_role;
