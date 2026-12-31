-- Start times: Church Anniversary 7:30AM, and every month Tikvah Hour 7AM,
-- Street Church 9AM and Fasting & Prayers 7PM (each day).
update public.events
set starts_at  = case title
                   when 'Church Anniversary' then time '07:30'
                   when 'Tikvah Hour'        then time '07:00'
                   when 'Street Church'      then time '09:00'
                   else time '19:00'
                 end,
    updated_at = now()
where title in ('Church Anniversary', 'Tikvah Hour', 'Street Church', 'Fasting & Prayers');
