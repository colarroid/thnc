-- "Tripple C Event Center", without the full stop.
update public.events
set place      = replace(place, 'Tripple C. ', 'Tripple C '),
    updated_at = now()
where place like 'Tripple C. %';
