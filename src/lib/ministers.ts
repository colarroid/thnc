/** The church's leadership team, in the order of the Leadership page. */
export type Minister = {
  name: string;
  role: string;
  photo: string;
};

const PHOTOS = "/images/ministers";

export const ministers: Minister[] = [
  {
    name: "Olumide Owolabi",
    role: "Senior Pastor",
    photo: `${PHOTOS}/olumide-owolabi.jpg`,
  },
  {
    name: "ImisiOluwa Owolabi",
    role: "Senior Pastor",
    photo: `${PHOTOS}/imisioluwa-owolabi.jpg`,
  },
  {
    name: "Emmanuel Aina",
    role: "Associate Pastor",
    photo: `${PHOTOS}/emmanuel-aina.jpg`,
  },
  {
    name: "Mariam Ogungbenro",
    role: "Associate Pastor",
    photo: `${PHOTOS}/mariam-ogungbenro.jpg`,
  },
  {
    name: "Maureen Odidison",
    role: "Associate Pastor",
    photo: `${PHOTOS}/maureen-odidison.jpg`,
  },
  {
    name: "Funke Oloyede",
    role: "Associate Pastor",
    photo: `${PHOTOS}/funke-oloyede.jpg`,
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
