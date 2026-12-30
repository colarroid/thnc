/** The choices on the Get Involved form. The database accepts only these
    (supabase/migrations), so change both together. */
export const genders = ["Male", "Female"] as const;
export const statuses = ["Single", "Married"] as const;

/** To join a group, or a serving team. */
export type Kind = "connect" | "serve";

/** The departments to serve in, on the Get Involved page and in its form, and
    the teams in each. */
export const serving: { name: string; text: string; teams?: string[] }[] = [
  {
    name: "Hospitality",
    text: "Cares for the people of the church.",
    teams: ["Welfare", "Church Care", "Ushering"],
  },
  {
    name: "Creative and Media",
    text: "Captures our services in photos and video, runs the sound, screens and equipment, and shares the life and message of the church online through the week.",
    teams: [
      "Audio Visuals",
      "Photography",
      "Social Media",
      "Sound and Technical",
      "Online Church",
    ],
  },
  {
    name: "Worship",
    text: "Leads the church in worship.",
    teams: ["Hope Levites"],
  },
  {
    name: "Discipleship",
    text: "Helps people grow in their faith.",
    teams: ["Sunday School", "Prayer"],
  },
  {
    name: "Childcare",
    text: "Looks after the children, so that families can worship.",
  },
  {
    name: "Outreach",
    text: "Takes the love of Christ beyond our walls, to the streets, campuses and homes around us.",
    teams: ["Evangelism", "Campus", "Cloth and Medical Drive"],
  },
  {
    name: "Administration",
    text: "Works behind the scenes, so that everything runs well, and plans and hosts the church’s events, from the first idea to the day itself.",
    teams: ["Hope Ops", "Events"],
  },
];
