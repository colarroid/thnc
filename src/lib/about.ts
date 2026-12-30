/** The About page's words, from the church's own pages: About Us, Our Beliefs,
    Core Values and Our Strategy on thehopenation.church. */

export const vision =
  "To powerfully preach and translate the Gospel of Christ, so that no one is left behind.";

export const mission =
  "Serving as an apostolic church that equips and disciples every believer to be sent; with a call, a voice, and a gift into all spheres of influence, building homes and shaping nations so that no one is left behind.";

export const ministry =
  "With the help of the Holy Spirit, we strive to nurture and develop all to the full potential of their callings, thereby raising them to be the leaders they are called to be in their different places of life assignments.";

export const story = [
  {
    when: "2019",
    title: "A New Beginning",
    text: "Pastors Olumide and ImisiOluwa were commissioned to lead TFOLC Hope Center, marking the beginning of a new chapter.",
  },
  {
    when: "13 January 2019",
    title: "First Gathering",
    text: "Friends gathered for our first afternoon fellowship, united by a hunger for God and a vision for impact.",
  },
  {
    when: "2 March 2019",
    title: "Morning Services",
    text: "We transitioned into full morning services, marking a new season of growth.",
  },
  {
    when: "2023",
    title: "A Standalone Church",
    text: "TFOLC Hope Center became The Hope Nation Church, establishing its identity as a standalone church.",
  },
  {
    when: "Today",
    title: "The Journey Continues",
    text: "We gather every Sunday in Yaba, Lagos, and online, carrying forward our vision: that no one will be left behind.",
  },
];

export const how = [
  {
    title: "Equipping the saints",
    text: "For life, leadership, and ministry through intentional teaching, mentoring, and activation.",
  },
  {
    title: "Discipling believers",
    text: "By preserving culture, message, and identity across generations.",
  },
  {
    title: "Sending every believer",
    text: "Into spheres such as family, education, governance, business, arts, and media.",
  },
  {
    title: "Building homes",
    text: "Strong families are the bedrock of revival and societal transformation.",
  },
  {
    title: "Shaping nations",
    text: "Through Spirit-led leaders who carry Kingdom values in every domain.",
  },
  {
    title: "Honoring every person",
    text: "As sent with a call, a voice, and a gift. No one is left behind.",
  },
];

export const strategy = [
  {
    title: "Events",
    text: "Sunday Service and FEED, our online midweek service, are our core platforms for teaching, community and family.",
  },
  {
    title: "Ministries",
    text: "Groups for people who share an interest or a season of life: singles, married couples, men, women, campus and more.",
  },
  {
    title: "Outreach",
    text: "Evangelism, cloth drives, medical drives and campus events.",
  },
  {
    title: "Music & Art",
    text: "Shaping culture through our songs, plays and arts, to reach more souls and influence them for Christ.",
  },
  {
    title: "Discipleship",
    text: "Solid cell units, effective departments, and training for workers, members and visitors.",
  },
];

type Verse = { title: string; text: string; verse: string };

/** The statements are the church's, word for word; the titles are ours. */
export const beliefs: Verse[] = [
  {
    title: "One God",
    text: "We believe in one God – Father, Son and Holy Spirit, Creator of all things.",
    verse: "Matthew 28:19",
  },
  {
    title: "Jesus Christ",
    text: "We believe that the Lord Jesus Christ, the only begotten Son of God, was conceived of the Holy Spirit, born of the Virgin Mary, and was crucified for the sins of mankind; He died, was buried and rose from the dead on the third day. He ascended into heaven and is now seated at the right hand of God the Father and is true God and true man.",
    verse: "1 Corinthians 15:3–4",
  },
  {
    title: "The Bible",
    text: "We believe in the Bible in its entirety to be the inspired Word of God and the infallible rule of faith and conduct.",
    verse: "2 Timothy 3:16",
  },
  {
    title: "The resurrection",
    text: "We believe in the resurrection of the dead, the eternal joy of the saved, and the eternal punishment of the lost.",
    verse: "Matthew 25:46",
  },
  {
    title: "Sanctification",
    text: "We believe in sanctification through the Word of God and by the Holy Spirit, and we believe in personal holiness, purity of heart and life.",
    verse: "Hebrews 12:14",
  },
  {
    title: "Baptism",
    text: "We believe in water baptism, in the baptism in the Holy Spirit as distinct from the New Birth, and evidenced by speaking with tongues as the Spirit of God gives utterance.",
    verse: "Acts 2:4",
  },
  {
    title: "The gifts of the Spirit",
    text: "We believe in the gifts of the Spirit, and the evidence of the fruit of the Spirit. We believe all these are available to believers.",
    verse: "1 Corinthians 12:7",
  },
  {
    title: "The return of Christ",
    text: "We believe in the Christian’s hope – the soon coming, personal return of the Lord Jesus Christ.",
    verse: "Titus 2:13",
  },
];

export const cornerstones: Verse[] = [
  {
    title: "No one will be left behind",
    text: "We are committed to raising a culture of discipleship, and accountability, where everyone is intentionally guided toward growth and maturity in Christ.",
    verse: "Colossians 1:28",
  },
  {
    title: "The same Spirit that raised Christ from the dead",
    text: "The Holy Spirit who raised Jesus from the dead now dwells within us, giving life to our hearts and strength to our mortal bodies to live victoriously.",
    verse: "Romans 8:11",
  },
  {
    title: "The stretching will not kill us",
    text: "God allows seasons of pressure and challenge to expand our capacity, deepen our faith, and equip us for greater impact, never to destroy us.",
    verse: "Isaiah 43:2",
  },
  {
    title: "God works in us",
    text: "It is God Himself who shapes our desires and empowers our actions, enabling us to align with His will and accomplish His good pleasure.",
    verse: "Philippians 2:13",
  },
  {
    title: "Stubbornly refuse the devil’s lies",
    text: "We actively reject every deception, accusation, and false narrative of the enemy, standing firm on God’s truth and promises.",
    verse: "2 Corinthians 10:3–6",
  },
  {
    title: "Not my thoughts",
    text: "We surrender our understanding and reasoning to God, trusting His wisdom and perspective above our own, and walking in His higher ways.",
    verse: "Isaiah 55:8",
  },
  {
    title: "Dápadà",
    text: "A Yoruba expression meaning “back to sender.” Every lie, attack, or scheme of the enemy is resisted, rebuked, and rendered powerless as we stand firm in the authority of Christ.",
    verse: "James 4:7",
  },
];

/** The church's fourteen core values. The groups and their names are ours. */
export const values: { name: string; values: Verse[] }[] = [
  {
    name: "Rooted in the Gospel",
    values: [
      {
        title: "God is good",
        text: "We live the Agape Way: love is our lens for life and leadership.",
        verse: "Psalm 100:5, 1 John 4:16",
      },
      {
        title: "Salvation",
        text: "We joyfully embrace our identity in Christ as saved, secure, and sent.",
        verse: "Romans 1:16, 2 Corinthians 5:17",
      },
      {
        title: "The Gospel of Christ",
        text: "We preach and translate the Gospel in ways that transform lives and cultures.",
        verse: "Romans 1:16, Acts 4:12",
      },
      {
        title: "The Word",
        text: "We are rooted in the transformative power of God’s Word.",
        verse: "2 Timothy 3:16–17, Hebrews 4:12",
      },
    ],
  },
  {
    name: "Led by His presence",
    values: [
      {
        title: "His presence",
        text: "God’s presence is our pursuit: it defines our atmosphere and fuels our mission.",
        verse: "Exodus 33:14, Psalm 16:11",
      },
      {
        title: "Worship",
        text: "Worship is more than a song. It is honour, a response to His love and presence. It is surrender, love, and awe expressed from the heart.",
        verse: "John 4:23–24, Psalm 95:6",
      },
      {
        title: "Intercession",
        text: "We are a praying people, standing in the gap for our church, communities, and nations.",
        verse: "Ezekiel 22:30, 1 Thessalonians 5:17",
      },
      {
        title: "Hearing the voice of God",
        text: "We are a prophetic people who listen, discern, and obey His leading.",
        verse: "John 10:27, Amos 3:7",
      },
      {
        title: "The supernatural",
        text: "We walk in the Spirit and believe in signs, wonders, and miracles as normal Kingdom life.",
        verse: "Mark 16:17–18, Acts 2:17",
      },
    ],
  },
  {
    name: "Sent to people",
    values: [
      {
        title: "Healthy family and community",
        text: "We intentionally build strong marriages, families, and authentic covenant communities.",
        verse: "Psalm 68:6, Ephesians 5:21–33",
      },
      {
        title: "Honour",
        text: "We value every person, gift, and grace with Christlike humility and respect.",
        verse: "Romans 12:10, 1 Peter 2:17",
      },
      {
        title: "Generosity",
        text: "We reflect the heart of our Father by giving freely and sacrificially.",
        verse: "2 Corinthians 9:6–8, Acts 20:35",
      },
      {
        title: "Hope",
        text: "We are a glorious church, igniting hope and light in dark places.",
        verse: "Romans 15:13, Colossians 1:27",
      },
      {
        title: "Kingdom advancement",
        text: "We are committed to evangelism, discipleship, and stewarding an Ekklesia mindset in every sphere.",
        verse: "Matthew 6:10, Isaiah 9:7",
      },
    ],
  },
];
