/** The church's leadership team, in the order of the Leadership page. */
export type Minister = {
  name: string;
  role: string;
  photo: string;
  /** A dark shade of the photo's own backdrop, filling the rest of the slide. */
  tone: string;
};

const PHOTOS = "/images/ministers";

export const ministers: Minister[] = [
  {
    name: "Olumide Owolabi",
    role: "Senior Pastor",
    photo: `${PHOTOS}/olumide-owolabi.jpg`,
    tone: "#17181c",
  },
  {
    name: "ImisiOluwa Owolabi",
    role: "Senior Pastor",
    photo: `${PHOTOS}/imisioluwa-owolabi.jpg`,
    tone: "#232a23",
  },
  {
    name: "Emmanuel Aina",
    role: "Associate Pastor",
    photo: `${PHOTOS}/emmanuel-aina.jpg`,
    tone: "#2b2d37",
  },
  {
    name: "Mariam Ogungbenro",
    role: "Associate Pastor",
    photo: `${PHOTOS}/mariam-ogungbenro.jpg`,
    tone: "#2c323b",
  },
  {
    name: "Maureen Odidison",
    role: "Associate Pastor",
    photo: `${PHOTOS}/maureen-odidison.jpg`,
    tone: "#302f3a",
  },
  {
    name: "Funke Oloyede",
    role: "Associate Pastor",
    photo: `${PHOTOS}/funke-oloyede.jpg`,
    tone: "#3a332c",
  },
];

export type Team = { id: string; name: string; members: Minister[] };

const withRole = (role: string) => ministers.filter((m) => m.role === role);

/** The Leadership page's sections. */
export const teams: Team[] = [
  {
    id: "senior-pastors",
    name: "Senior Pastors",
    members: withRole("Senior Pastor"),
  },
  {
    id: "associate-pastors",
    name: "Associate Pastors",
    members: withRole("Associate Pastor"),
  },
];
