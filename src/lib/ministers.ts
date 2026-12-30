/** The church's leadership team, in the order of the Leadership page. */
export type Minister = {
  name: string;
  role: string;
  photo: string;
  /** Their page's address: /leadership/slug (a folder in src/app/leadership). */
  slug?: string;
  /** Paragraphs; *asterisks* mark a title in italics. */
  bio?: string[];
  /** For the card on the Leadership page. Taken from their bios, not quotes
      of theirs, so it says where each comes from. */
  message?: { title: string; from: string; text: string };
};

const PHOTOS = "/images/ministers";

export const ministers: Minister[] = [
  {
    name: "Olumide Owolabi",
    slug: "olumide-owolabi",
    role: "Senior Pastor",
    photo: `${PHOTOS}/olumide-owolabi.webp`,
    message: {
      title: "Built, Not Self-Made",
      from: "The message of Pastor Olumide’s book",
      text: "God made man, and only God can define him.",
    },
    bio: [
      "Olumide Owolabi is a pastor, author and business leader. He and his wife, Pastor ImisiOluwa Owolabi, serve together as Lead Pastors of The Hope Nation Church.",
      "He is the author of *Built, Not Self-Made: A Man’s Guide to Building With God*. Drawing on Psalm 127, the book challenges the idea of the self-made man. Its message is simple: God made man, and only God can define him.",
      "Olumide also brings years of leadership in the marketplace. He has held senior commercial roles in aviation and consumer goods, including at Air France-KLM and Guinness Nigeria, and most recently served as Country Manager of Travelstart Nigeria. His work has earned him several awards, including Air France-KLM’s global Sales Excellence Champion of Champions in 2019.",
      "In the church and in the workplace, he is committed to helping people grow and lead well.",
    ],
  },
  {
    name: "ImisiOluwa Owolabi",
    slug: "imisioluwa-owolabi",
    role: "Senior Pastor",
    photo: `${PHOTOS}/imisioluwa-owolabi.webp`,
    message: {
      title: "Faith and leadership",
      from: "What Pastor ImisiOluwa believes",
      text: "They are not separate journeys, but one cohesive calling.",
    },
    bio: [
      "ImisiOluwa Owolabi is a transformational leader, pastor, strategist, certified therapist, and legacy builder who seamlessly integrates faith, strategy, and innovation to inspire sustainable hope and global leadership.",
      "She is the President of Hope365 Ministries and Founder of Dreams Meet Strategy (DMS), a globally-focused academy and consulting firm that helps individuals and organizations birth ideas, structure sustainable businesses, elevate leadership, and shape lasting legacies.",
      "Through pioneering platforms like the Hope365 App (a revolutionary, free one-stop hub for courses, community, and personal/spiritual development) and movements like WhenFriendsPray and The Intercession and Revival Academy (IARA), ImisiOluwa equips a generation of kingdom-focused, solution-driven leaders who are spiritually rooted and globally relevant.",
      "A holder of a Master’s degree in Theology, with over 16 years of experience as a corporate trainer and strategist, her voice combines prophetic insight, emotional intelligence, and strategic innovation, helping people turn purpose into influence and vision into tangible results, reflecting her belief that faith and leadership are not separate journeys, but one cohesive calling.",
      "An award-winning voice in leadership and ministry, ImisiOluwa has been featured in Leading Ladies Africa’s 100 Most Inspiring Women in Nigeria, The Church 100, and Mogulette Africa’s 100 Most Inspiring Women in Africa. Her books, *When Prayer Becomes A Lifestyle: Prayer Looks Good on You* and others, continue to shape lives across generations.",
      "She co-pastors The Hope Nation Church in Lagos, Nigeria, alongside her husband and best friend, Olumide Owolabi, and carries one life-defining identity, “Jesus’ Baby,” committed to building a world where faith fuels strategy, living each day to inspire hope, awaken greatness, and extend God’s kingdom influence across every sphere.",
    ],
  },
  {
    name: "Emmanuel Aina",
    role: "Associate Pastor",
    photo: `${PHOTOS}/emmanuel-aina.webp`,
  },
  {
    name: "Mariam Ogungbenro",
    role: "Associate Pastor",
    photo: `${PHOTOS}/mariam-ogungbenro.webp`,
  },
  {
    name: "Maureen Odidison",
    role: "Associate Pastor",
    photo: `${PHOTOS}/maureen-odidison.webp`,
  },
  {
    name: "Funke Oloyede",
    role: "Associate Pastor",
    photo: `${PHOTOS}/funke-oloyede.webp`,
  },
];

/** The address of someone's own page, if they have one. */
export const bioPath = ({ slug }: Minister) => slug && `/leadership/${slug}`;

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
