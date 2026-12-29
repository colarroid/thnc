/** Who a visitor is coming with, on the Plan Your Visit page. The database
    accepts only these (supabase/migrations), so change both together. */
export const parties = [
  "Just me",
  "Me and one other",
  "My family, with children",
  "A group",
] as const;
