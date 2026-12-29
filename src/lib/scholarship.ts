/**
 * The church's scholarship. The application form and its admin dashboard are a
 * separate site; this page only describes the programme and links to the form.
 * Set `open` to true (and update the session and dates) when applications open.
 */
export const scholarship = {
  open: false,
  session: "2026/2027",
  form: "https://scholarship.thehopenation.church/apply",

  tracks: [
    "ICT",
    "Photography & Videography",
    "Graphics Design",
    "Male Fashion",
    "Female Fashion",
    "Sales",
  ],

  steps: [
    {
      name: "Check your eligibility",
      text: "Answer four quick questions to see whether you can apply.",
    },
    {
      name: "Apply",
      text: "Submit one application for school fees, a laptop, or internship and mentorship. Rank your choices in order of preference.",
    },
    {
      name: "Meet the panel",
      text: "Shortlisted applicants will be contacted.",
    },
    {
      name: "Begin your programme",
      text: "Successful applicants will receive their award and begin their journey with an assigned mentor and discipler.",
    },
  ],

  eligibility: [
    "I am in 100L or Direct Entry 200L at the University of Lagos, or in 200L at the College of Medicine, University of Lagos (Idi-Araba), in the 2026/2027 session",
    "I am registered for the 2026/2027 session",
    "I am born again",
    "I am open to regular reviews and meetings within the school compound with my assigned mentor and discipler",
  ],

  documents: [
    {
      group: "100L Unilag",
      items: [
        { name: "Student ID card or admission letter" },
        {
          name: "Entry qualification result",
          detail: "UTME, A-Level, JUPEB, IJMBE, ND or similar",
        },
        { name: "2026/2027 school fees invoice or portal printout" },
        { name: "A recent passport photograph" },
      ],
    },
    {
      group: "DE 200L Unilag",
      items: [
        { name: "Student ID card or admission letter" },
        {
          name: "Entry qualification result",
          detail: "UTME, A-Level, JUPEB, IJMBE, ND or similar",
        },
        { name: "JAMB Direct Entry slip", optional: true },
        { name: "2026/2027 school fees invoice or portal printout" },
        { name: "A recent passport photograph" },
      ],
    },
    {
      group: "200L Medilag",
      items: [
        { name: "Student ID card or admission letter" },
        { name: "100L result", detail: "Portal printout showing your CGPA" },
        { name: "2026/2027 school fees invoice or portal printout" },
        { name: "A recent passport photograph" },
      ],
    },
  ] as {
    group: string;
    items: { name: string; detail?: string; optional?: boolean }[];
  }[],

  questions: [
    { text: "What would this scholarship change for you?", words: 200 },
    {
      text: "In what area of your life would you like to be mentored?",
      words: 100,
    },
    { text: "Tell us briefly about your Christian faith.", words: 100 },
  ],

  scoring: [
    { name: "Financial need", points: 40 },
    {
      name: "Academic standing",
      detail:
        "UTME score for 100L; entry qualification for Direct Entry; CGPA for Medilag 200L",
      points: 30,
    },
    { name: "Your written answers", points: 20 },
    { name: "Referees and character", points: 10 },
  ],

  opens: "Monday, 7 December 2026",
  closes: "Monday, 21 December 2026",

  terms: [
    {
      group: "For everyone",
      items: [
        "Open only to students in 100L or Direct Entry 200L at the University of Lagos, or in 200L at the College of Medicine, University of Lagos, who are registered for the 2026/2027 session.",
        "Applicants must be born again and open to regular reviews and meetings within the school compound with an assigned mentor and discipler.",
        "One application per student. Students can be awarded either a scholarship, a laptop or an internship.",
        "False or altered documents or information lead to disqualification, even after an award is made.",
        "Recipients agree to their name and photograph being shared by The Hope Nation Church.",
        "If a recipient cannot be verified, the award passes to a reserve.",
        "Applicants’ information is used only to assess applications and run the programme, in line with the Nigeria Data Protection Act 2023.",
      ],
    },
    {
      group: "School fees",
      items: [
        "Covers core school fees only, up to ₦250,000 per session, from 200L to the final year of the recipient’s course (400L or 500L). It does not cover accommodation or any other costs.",
        "Fees are paid directly to the university. The award cannot be paid in cash, exchanged or transferred.",
        "The award is renewed each session, subject to the recipient keeping a CGPA of at least 3.80 out of 5.00 and meeting with their mentor and discipler as scheduled.",
      ],
    },
    {
      group: "Laptops",
      items: [
        "Each laptop is brand new, with its receipt. It cannot be exchanged for cash, sold, given out, or transferred.",
      ],
    },
    {
      group: "Internship and mentorship",
      items: [
        "Interns take part in one of the six tracks for one academic year and are expected to attend as scheduled. Places depend on availability in each track, and an applicant may be offered their second-choice track.",
      ],
    },
  ],

  faq: [
    {
      q: "What exactly is the scholarship?",
      a: "The Hope Nation Church Scholarship is a scholarship, discipleship and mentorship programme for University of Lagos students. It offers support towards school fees for four students, laptops for two students, and internship and mentorship opportunities for ten students.",
    },
    {
      q: "Is this real, or is it a scam?",
      a: "Yes, this is a genuine programme run by The Hope Nation Church, located at Tripple C Event Center, 8/9 Commercial Avenue, Sabo, Yaba, Lagos, Nigeria. The Hope Nation Church will never ask you to pay any money to apply for or receive any part of this scholarship.",
    },
    {
      q: "How many places are available?",
      a: "There are sixteen places: four for school fees, two laptops, and ten internship and mentorship opportunities.",
    },
    {
      q: "If I am not selected for the school fees scholarship, can I still receive another award?",
      a: "Yes. If you are not selected for the school fees scholarship, you may still be considered for a laptop or an internship opportunity, based on your ranked preferences and the selection process. Each applicant can receive only one award.",
    },
    {
      q: "How many sessions does the school fees award cover?",
      a: "The award covers core school fees from 200L until your final year (400L or 500L, depending on your course), subject to maintaining a CGPA of at least 3.80 and meeting with your mentor and discipler as scheduled.",
    },
    {
      q: "Does the school fees award cover accommodation?",
      a: "The school fees award covers core school fees only. It does not cover accommodation, books, feeding or other costs.",
    },
    {
      q: "What are the internship tracks?",
      a: "The six tracks are ICT, Photography & Videography, Graphics Design, Male Fashion, Female Fashion and Sales.",
    },
    {
      q: "Who can apply?",
      a: "Students who are currently in 100L or Direct Entry 200L at the University of Lagos, or in 200L at the College of Medicine, University of Lagos, and who are born again.",
    },
    {
      q: "Do I need to be a member of The Hope Nation Church?",
      a: "No. You do not need to be a member of The Hope Nation Church to apply.",
    },
    {
      q: "Do I have to join Hope City Fellowship?",
      a: "No. Membership of Hope City Fellowship is not a requirement for any part of the scholarship. You are welcome to join if you would like to.",
    },
    {
      q: "What does mentorship and discipleship involve?",
      a: "Every recipient will be assigned a mentor and discipler who will provide guidance, encouragement, and regular reviews within the school compound.",
    },
    {
      q: "I’m in 100L and don’t have my student ID yet.",
      a: "You can upload your admission letter instead.",
    },
    {
      q: "I’m a Direct Entry student without a UTME score.",
      a: "You can upload your entry qualification result and your JAMB Direct Entry slip instead.",
    },
    {
      q: "When does the application open and close?",
      a: "Applications open on Monday, 7 December 2026 and close on Monday, 21 December 2026 at 11:59pm.",
    },
    {
      q: "Can I edit my application after submitting?",
      a: "No. Please review your application carefully before submitting it.",
    },
    {
      q: "How will I know if I’ve been selected?",
      a: "Shortlisted applicants will be contacted by phone using the number provided in their application.",
    },
  ],
};
