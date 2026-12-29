/** The types of enquiry on the Contact Us page. The database accepts only
    these (supabase/migrations), so change both together. */
export const enquiries = [
  "General",
  "Prayer request",
  "Events",
  "Giving",
  "Testimony",
] as const;
