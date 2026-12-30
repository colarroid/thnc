-- Keeps spam out of the forms, and readies what they save for the admin
-- dashboard. Safe to run more than once.

-- Spam is set aside, not thrown away, in case a real person was caught:
-- filter spam = true to look through it. handled_at is for the dashboard, once
-- someone has dealt with an entry.
alter table public.connections
  add column if not exists spam boolean not null default false,
  add column if not exists handled_at timestamptz;
alter table public.visits
  add column if not exists spam boolean not null default false,
  add column if not exists handled_at timestamptz;
alter table public.contact_messages
  add column if not exists spam boolean not null default false,
  add column if not exists handled_at timestamptz;
alter table public.newsletter_subscribers
  add column if not exists spam boolean not null default false;

create index if not exists connections_sent_at on public.connections (sent_at desc);
create index if not exists visits_sent_at on public.visits (sent_at desc);
create index if not exists contact_messages_sent_at on public.contact_messages (sent_at desc);

-- The site's own server (and the dashboard on it) may mark and delete entries,
-- but not change what someone wrote.
grant update (spam, handled_at), delete on public.connections to service_role;
grant update (spam, handled_at), delete on public.visits to service_role;
grant update (spam, handled_at), delete on public.contact_messages to service_role;
grant update (spam) on public.newsletter_subscribers to service_role;

-- What was sent in the last day, to notice when someone sends too much. The
-- internet address and the email are only kept as one-way fingerprints.
create table if not exists public.form_sends (
  id      bigint      generated always as identity primary key,
  sent_at timestamptz not null default now(),
  form    text        not null check (char_length(form) between 1 and 40),
  sender  text        not null check (sender ~ '^[0-9a-f]{64}$'),
  person  text        not null check (person ~ '^[0-9a-f]{64}$')
);
create index if not exists form_sends_sent_at on public.form_sends (sent_at);

alter table public.form_sends enable row level security;
revoke all on public.form_sends from anon, authenticated;
grant select, insert, delete on public.form_sends to service_role;

-- Counts this send, and says whether it is allowed. In an hour: 5 for one
-- email address; 60 for one internet address, as everyone on the church's
-- Wi-Fi, or on one mobile network, can share it; 400 for the form as a whole.
create or replace function public.may_send(p_form text, p_sender text, p_person text)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_all    integer;
  v_sender integer;
  v_person integer;
begin
  -- One at a time per form, so that a burst can't slip past the count.
  perform pg_catalog.pg_advisory_xact_lock(727275, pg_catalog.hashtext(p_form));

  delete from public.form_sends where sent_at < now() - interval '1 day';

  select count(*),
         count(*) filter (where s.sender = p_sender),
         count(*) filter (where s.person = p_person)
    into v_all, v_sender, v_person
  from public.form_sends s
  where s.form = p_form and s.sent_at > now() - interval '1 hour';

  if v_all >= 400 or v_sender >= 60 or v_person >= 5 then
    return false;
  end if;

  insert into public.form_sends (form, sender, person)
  values (p_form, p_sender, p_person);
  return true;
end;
$$;

revoke all on function public.may_send(text, text, text) from public, anon, authenticated;
grant execute on function public.may_send(text, text, text) to service_role;

-- The new columns and function are seen by the site at once.
notify pgrst, 'reload schema';
