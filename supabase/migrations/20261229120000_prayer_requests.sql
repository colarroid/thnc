-- "Prayer request" joins the types of enquiry on the Contact Us page.
alter table public.contact_messages
  drop constraint if exists contact_messages_enquiry_check;
alter table public.contact_messages
  add constraint contact_messages_enquiry_check
  check (enquiry in ('General', 'Prayer request', 'Events', 'Giving', 'Testimony'));
