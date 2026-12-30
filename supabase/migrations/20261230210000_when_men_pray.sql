-- When Men Pray: its flyer, and 7AM on Zoom (so not offered as a visit).
-- An event's picture can also be one of the site's own, "/images/...".
alter table public.events drop constraint if exists events_image_url_check;
alter table public.events add constraint events_image_url_check
  check (image_url ~ '^(https:/)?/[^/]');

update public.events
set image_url  = '/images/events/when-men-pray.webp',
    starts_at  = '07:00',
    place      = 'Online, on Zoom',
    visit      = false,
    updated_at = now()
where title = 'When Men Pray';
