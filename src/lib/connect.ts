/** The choices on the Get Involved form. The database accepts only these
    (supabase/migrations), so change both together. */
export const genders = ["Male", "Female"] as const;
export const statuses = ["Single", "Married"] as const;

/** To join a group, or a serving team. */
export type Kind = "connect" | "serve";

/** The serving teams, on the Get Involved page and in its form. */
export const teams = [
  {
    name: "Evangelism",
    text: "Takes the church to the streets and shares the hope we have, as at Street Church.",
  },
  {
    name: "Child Care",
    text: "Looks after the children, so that families can worship.",
  },
  {
    name: "Church Care",
    text: "Cares for the people of the church.",
  },
  {
    name: "Discipleship",
    text: "Helps people grow in their faith.",
  },
  {
    name: "Hope Ops",
    text: "Works behind the scenes, so that everything runs well.",
  },
] as const;
