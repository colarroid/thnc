-- Power Up starts at 8AM, every month.
update public.events
set starts_at  = '08:00',
    updated_at = now()
where title = 'Power Up';
