-- Pictures, times and places for more events. (Run after
-- 20261230210000_when_men_pray.sql, which allows pictures from the site.)
update public.events
set image_url  = '/images/events/crossover.webp',
    place      = 'Tripple C. Event Center, 8/9 Commercial Avenue, Sabo, Yaba, Lagos, Nigeria',
    updated_at = now()
where title = 'Crossover Service';

update public.events
set image_url  = '/images/events/24-hour-prayers.webp',
    starts_at  = '00:00',
    ends_at    = '00:00',
    place      = 'Online',
    updated_at = now()
where title = '24-Hour Prayers';

update public.events
set title      = 'FEED',
    image_url  = '/images/events/feed.webp',
    updated_at = now()
where title in ('Feed', 'FEED');

update public.events
set image_url  = '/images/events/tikvah-hour.webp',
    updated_at = now()
where title = 'Tikvah Hour';

-- The Church Anniversary is at the normal Sunday service time.
update public.events
set starts_at  = '08:20',
    ends_at    = '12:00',
    place      = 'Tripple C. Event Center, 8/9 Commercial Avenue, Sabo, Yaba, Lagos, Nigeria',
    updated_at = now()
where title = 'Church Anniversary';

update public.events
set image_url  = '/images/events/street-church.webp',
    updated_at = now()
where title = 'Street Church';

update public.events
set image_url  = '/images/events/fasting-and-prayers.webp',
    updated_at = now()
where title = 'Fasting & Prayers';
