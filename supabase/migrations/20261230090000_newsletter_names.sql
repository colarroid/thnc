-- The newsletter form asks for a name once the email address is on the list.
-- Empty for those who joined before, or who stopped at their address.
alter table public.newsletter_subscribers
  add column first_name text check (char_length(first_name) between 1 and 120),
  add column last_name  text check (char_length(last_name) between 1 and 120);

-- The site's own server may add the name, and change nothing else.
grant update (first_name, last_name) on public.newsletter_subscribers to service_role;
