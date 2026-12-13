// Every class offered this school year, with its time and tuition.
//
// This file is the one place class names, times and fees live. The class
// pages and the full schedule on the Registration page are all built from it,
// so they can no longer disagree with each other.
//
// Times and fees match the 2026–2027 registration form. When the form
// changes, change this file too.
//
// Fields
//   id        short, unique, used for #links (letters, numbers and dashes only)
//   name      English name;  nameZh  Chinese name (optional)
//   sections  one entry per time slot: { level, time, fee }
//   who       who the class is for
//   teacher   instructor name(s) (optional)
//   about     description; each string is one paragraph (basic HTML allowed)
//   bring     materials list (optional)
//   note      a short note shown under the class (optional)

export const periods = [
  { id: "early", label: "9:00 / 9:15 – 10:30", note: "Language classes and some adult classes" },
  { id: "p2", label: "10:30 – 11:30" },
  { id: "p3", label: "11:30 – 12:30" },
  { id: "afternoon", label: "Sunday afternoon and evening", note: "Chinese dance" },
];

const LANG = "9:00 – 10:30";

export const language = {
  heritage: {
    title: "Chinese for Mandarin-speaking families",
    titleZh: "马立平中文",
    intro: [
      "For children who hear Mandarin at home. Classes use the <a href=\"https://mlpchinese.com/\">Ma Liping (马立平) textbooks</a> and build reading, writing and comprehension, including Pinyin and longer reading passages. Each class also covers Chinese holidays, customs and traditions.",
      "Textbook PDFs for the first week of each level are on the <a href=\"https://mlpchinese.com/website/page/gettingstarted/\">MLP website</a>, along with instructions for creating a student account. Audio for the textbooks is on the <a href=\"https://www.ximalaya.com/zhubo/115568502/album/\">MLP Ximalaya channel</a>.",
    ],
    classes: [
      { id: "mlp-k", name: "Kindergarten", nameZh: "幼儿班", time: LANG, fee: 780, who: "Recommended minimum age 4 by October 1. Children must be toilet trained.", book: "https://mlpchinese.com/website/page/K/" },
      { id: "mlp-1", name: "MLP Level 1", time: LANG, fee: 780, book: "https://mlpchinese.com/website/page/G1/" },
      { id: "mlp-2", name: "MLP Level 2", time: LANG, fee: 780, book: "https://mlpchinese.com/website/page/G2/" },
      { id: "mlp-3", name: "MLP Level 3", time: LANG, fee: 780, book: "https://mlpchinese.com/website/page/G3/" },
      { id: "mlp-4", name: "MLP Level 4", time: LANG, fee: 780, book: "https://mlpchinese.com/website/page/G4/" },
      { id: "mlp-5", name: "MLP Level 5", time: LANG, fee: 780, book: "https://mlpchinese.com/website/page/G5/" },
      { id: "mlp-6", name: "MLP Level 6", time: LANG, fee: 780, book: "https://mlpchinese.com/website/page/G6/" },
      { id: "mlp-7", name: "MLP Level 7", time: LANG, fee: 780, book: "https://mlpchinese.com/website/page/G7/" },
      { id: "mlp-8", name: "MLP Level 8", time: LANG, fee: 780, book: "https://mlpchinese.com/website/page/newgrade8/" },
      // The MLP site has no separate page for Level 9; it shares the Level 8 page.
      { id: "mlp-9", name: "MLP Level 9", time: LANG, fee: 780 },
    ],
  },
  bilingual: {
    title: "Chinese for non-Mandarin-speaking families",
    titleZh: "双语中文",
    intro: [
      "For children who don’t speak Mandarin at home. Through activities, songs, poems and simple readings, students learn characters and everyday spoken Chinese, building up to short conversations. Teachers order textbooks for the class after the first two weeks.",
    ],
    classes: [
      { id: "bilingual-beginner", name: "Bilingual Beginner", time: LANG, fee: 780, who: "Pre-K and kindergarten age, and former Bilingual 1–2" },
      { id: "bilingual-intermediate", name: "Bilingual Intermediate", time: LANG, fee: 780, who: "Former Bilingual 3–5" },
      { id: "bilingual-advanced", name: "Bilingual Advanced", time: LANG, fee: 780, who: "Former Bilingual 6 and above" },
    ],
  },
  other: {
    title: "AP Chinese, adult Chinese and study support",
    classes: [
      { id: "ap-chinese", name: "AP Chinese", nameZh: "AP 中文", time: "10:30 – 11:30", fee: 930, who: "High school students", about: ["Prepares students for the <a href=\"https://apcentral.collegeboard.org/courses/ap-chinese-language-and-culture/exam\">AP Chinese Language and Culture exam</a>."] },
      { id: "bilingual-adult", name: "Adult Chinese", nameZh: "成人中文", time: "10:30 – 11:30", fee: 780, who: "Adults learning Mandarin" },
      {
        id: "study-corner", name: "Chinese Study Corner", nameZh: "中文学习角", time: "10:30 – 11:30", fee: 540,
        about: [
          "An extra hour of Chinese in a small group, right after the language class. Students practise reading aloud, review new characters and vocabulary, and work through the week’s homework with a teacher on hand to answer questions.",
          "A good fit for students who want more practice, need help keeping up with their level, or are getting ready to move up a level.",
        ],
      },
    ],
  },
};

export const kids = [
  {
    id: "amc-8", name: "AMC 8", sections: [{ time: "11:30 – 12:30", fee: 540 }],
    who: "Grade 8 and below. Students should score at least 12 on a past AMC 8 to get the most from the class.",
    teacher: "Jefferson, Westwood High School student",
    about: [
      "Preparation for the AMC 8, the national math contest for students in grade 8 and below. Jefferson has taught this class at WCS since 2022. He is a USAJMO qualifier and awardee, scored perfectly on the AMC 8, qualified for the AIME, and placed first individually in the MATHCOUNTS chapter invitational round. He also helps coach the Thurston Middle School MATHCOUNTS team.",
      "Practice problems: <a href=\"https://artofproblemsolving.com/wiki/index.php/AMC_8_Problems_and_Solutions\">AMC 8 problems and solutions (AoPS wiki)</a>.",
    ],
  },
  {
    id: "amc-10", name: "AMC 10", sections: [{ time: "10:30 – 11:30", fee: 540 }],
    who: "Grade 10 and below, scoring between 5 and 12 on the AMC 10 and aiming to qualify for the AIME.",
    teacher: "Landon Xu (The Sage School) and Albert Xu (Phillips Exeter Academy)",
    about: [
      "Algebra, geometry, number theory and combinatorics, built up from the basics. Each class is a lecture followed by a problem session. Both instructors are AIME qualifiers, AMC 10 Honor Roll students and MIT PRIMES STEP participants.",
      "Past tests: <a href=\"https://artofproblemsolving.com/wiki/index.php/AMC_10_Problems_and_Solutions\">AMC 10 problems and solutions (AoPS wiki)</a>.",
    ],
  },
  {
    id: "biology", name: "Biology Preparatory", sections: [{ time: "11:30 – 12:30", fee: 540, level: "Online" }],
    who: "Grades 2–5 with a genuine interest in biology",
    teacher: "Duanmu Jiang",
    about: ["Biology and natural science for younger students, with lab work, experiments and homework. The class builds scientific reasoning and prepares students for middle and high school biology and the BioOlympiad."],
  },
  {
    id: "chess", name: "Chess", nameZh: "国际象棋",
    sections: [{ level: "Intermediate", time: "10:30 – 11:30", fee: 540 }, { level: "Beginner", time: "11:30 – 12:30", fee: 540 }],
    who: "Beginner: no experience needed. Intermediate: students who know the rules and can play a full game.",
    about: [
      "<strong>Beginner</strong> starts with how each piece moves, check and checkmate, castling and other special moves, then basic tactics such as forks and pins. Every class ends with practice games.",
      "<strong>Intermediate</strong> works on opening principles, tactical patterns, planning in the middlegame and common endgames. Students play longer games and go over them afterwards to learn from their mistakes.",
      "Chess builds concentration, patience and the habit of thinking a few moves ahead.",
    ],
  },
  {
    id: "chinese-culture", name: "Chinese Culture Exploration Journey", nameZh: "中国文化探索之旅",
    sections: [{ time: "10:30 – 11:30", fee: 540 }],
    who: "Elementary and middle school students learning Chinese, and anyone curious about Chinese culture",
    teacher: "Jiangdan Lin 林江丹",
    about: [
      "Culture first, not characters and grammar. Each unit follows the same pattern: look, listen, talk, make, compare and take home. Topics cover traditional culture, society and daily life, and contemporary China.",
      "Ms. Lin holds a master’s degree in management and has studied Chinese culture for international teachers at Beijing Chinese Language and Culture College, Jinan University and Qingdao University. She has won teaching and lesson-design awards in the US and China. The course is developed with Professor Wei Jiubao of Beijing Chinese Language and Culture College.",
    ],
  },
  {
    id: "drawing", name: "Drawing for Beginners", nameZh: "儿童绘画",
    sections: [{ time: "10:30 – 11:30", fee: 540 }],
    about: ["Cartooning and sketching."],
  },
  {
    id: "martial-arts", name: "Martial Arts", nameZh: "武术",
    sections: [{ time: "11:30 – 12:30", fee: 540 }],
    about: ["Performance forms and self-defense. Students may perform for WCS at events around Boston."],
  },
  {
    id: "math", name: "Singapore Math", nameZh: "新加坡数学",
    who: "Grades 1–7. Choose the level for the grade your child is entering in September.",
    about: [
      "Singapore Math teaches each topic in three steps: first with hands-on objects, then with pictures and bar models, and only then with numbers and symbols. Students learn why a method works, not just the steps, so they can solve word problems they haven’t seen before.",
      "Each grade follows the Singapore Math sequence for that year, with weekly practice. The class is a good complement to school math, whether your child needs more support or more challenge.",
    ],
    sections: [
      { level: "Grade 1", time: "10:30 – 11:30", fee: 540 },
      { level: "Grade 2", time: "11:30 – 12:30", fee: 540 },
      { level: "Grade 3", time: "10:30 – 11:30", fee: 540 },
      { level: "Grade 4", time: "11:30 – 12:30", fee: 540 },
      { level: "Grade 5", time: "10:30 – 11:30", fee: 540 },
      { level: "Grade 6", time: "11:30 – 12:30", fee: 540 },
      { level: "Grade 7", time: "10:30 – 11:30", fee: 540 },
    ],
  },
  {
    id: "ping-pong", name: "Ping Pong", nameZh: "乒乓球",
    sections: [{ time: "9:15 – 10:30", fee: 660 }, { time: "10:30 – 11:30", fee: 660 }],
    who: "Children and adults",
    about: ["Essential table tennis skills, one session a week: speed, power, spin and stamina, along with health awareness and focus."],
  },
  {
    id: "recitation", name: "Recitation and Performance", nameZh: "朗诵表演艺术班",
    sections: [{ level: "Intermediate", time: "10:30 – 11:30", fee: 930 }, { level: "Beginner", time: "11:30 – 12:30", fee: 930 }],
    who: "Anyone who understands spoken Chinese",
    teacher: "Guo Liyuan 郭俐媛",
    about: [
      "<strong>Beginner</strong> (about a year and a half): diction, breathing, tones and children’s poetry, with the goal of speaking up and performing confidently in Chinese. <strong>Intermediate</strong> (about two years): harder poems, classical verse, fables and stories, with more attention to understanding and analysing a piece.",
      "Ms. Guo trained under Xiao Jun, the only direct student of children’s storyteller Sun Jingxiu, and has judged national language competitions in China. In Boston she founded the Guo Liyuan Language Arts School and hosts community events.",
    ],
  },
  {
    id: "rubiks-cube", name: "Rubik’s Cube", nameZh: "魔方",
    sections: [{ level: "Intermediate", time: "10:30 – 11:30", fee: 540 }],
    teacher: "Maxim Lin",
    about: ["Solving the cube quickly and efficiently, from basic methods to advanced ones, with demonstrations and plenty of practice. Builds logical thinking and spatial reasoning."],
  },
  {
    id: "watercolor", name: "Watercolor Painting", nameZh: "水彩画",
    sections: [{ time: "11:30 – 12:30", fee: 540 }],
    who: "Ages 6–8 with some drawing experience; adults welcome",
    about: ["Builds on basic drawing with color: mixing, combining and using water and paper to get the effect you want."],
    bring: ["Pencil and eraser", "Watercolor paper", "Thick Sharpie or marker", "Watercolors", "Watercolor brushes", "Tissues", "Newspaper"],
  },
  {
    id: "web-apps", name: "Web App Development",
    // Listed as "Python & Web Programming" on the registration form.
    sections: [{ time: "10:30 – 11:30", fee: 540 }],
    who: "Grades 5–8. No programming experience needed.",
    teacher: "Isaac, Milton Academy student",
    note: "Listed as “Python & Web Programming” on the registration form.",
    about: [
      "HTML, CSS and JavaScript, then React and the basics of interface design. Students also learn Git and how to put a site online with Vercel, and finish with a project of their own.",
      "Isaac co-leads the Milton Academy Programming Club, scored a 5 on AP Computer Science A, and built LearnUnlock, a learning app used by more than 240 students. He and a friend won the 2025 Congressional App Challenge for their district.",
    ],
  },
  {
    id: "yo-yo", name: "Chinese Yo-Yo", nameZh: "扯铃",
    sections: [{ level: "Intermediate", time: "10:30 – 11:30", fee: 660 }, { level: "Beginner", time: "11:30 – 12:30", fee: 540 }],
    who: "Age 8 and up, or younger with the instructor’s approval",
    about: ["The Chinese yo-yo (diabolo) is a popular performance art that has been featured at the Westwood Chinese Cultural Night several times. A fun, very hands-on class."],
  },
];

export const adults = [
  {
    id: "yoga-zumba", name: "Yoga and Zumba", nameZh: "有氧减脂，塑身瑜伽",
    sections: [{ time: "9:15 – 10:30", fee: 540 }],
    about: ["Zumba for the first 30 minutes, then yoga. Wear comfortable clothes and bring a yoga mat."],
  },
  {
    id: "latin-dance", name: "Latin Dance", nameZh: "拉丁舞",
    sections: [{ level: "Adults", time: "9:15 – 10:30", fee: 540 }, { level: "Adults and kids", time: "11:30 – 12:30", fee: 780 }],
    teacher: "Liu Tun 刘暾",
    about: ["International-standard Latin dance from the fundamentals up. No partner needed; you start with individual steps."],
  },
  { ref: "ping-pong", name: "Ping Pong", nameZh: "乒乓球", sections: [{ time: "9:15 – 10:30", fee: 660 }, { time: "10:30 – 11:30", fee: 660 }] },
  { ref: "watercolor", name: "Watercolor Painting", nameZh: "水彩画", sections: [{ time: "11:30 – 12:30", fee: 540 }] },
  { ref: "bilingual-adult", name: "Adult Chinese", nameZh: "成人中文", sections: [{ time: "10:30 – 11:30", fee: 780 }] },
];

export const dance = {
  id: "chinese-dance", name: "Chinese Dance", nameZh: "民族舞",
  about: [
    "Technique, posture and a range of Chinese dance styles. Dancers represent WCS at events in and around Boston. Dance classes meet on Sunday afternoons and evenings, and tuition is paid directly to the dance teacher.",
  ],
  sections: [
    { level: "Pre-K / K", time: "4:00 – 5:00 pm", fee: 560 },
    { level: "Beginner, ages 6–10", time: "4:30 – 6:00 pm", fee: 720 },
    { level: "Intermediate", time: "5:00 – 7:00 pm", fee: 800 },
    { level: "Advanced", time: "6:00 – 8:00 pm", fee: 800 },
  ],
};

// Flat list of every enrichment section, for the schedule tables.
export const enrichmentRows = [
  ...kids.map((c) => ({ c, path: "/classes/enrichment/#" })),
  ...adults.filter((c) => !c.ref).map((c) => ({ c, path: "/classes/adults/#" })),
]
  .flatMap(({ c, path }) => c.sections.map((s) => ({ name: c.name, id: c.id, path, ...s })))
  .sort((a, b) => a.name.localeCompare(b.name) || (a.level || "").localeCompare(b.level || "", "en", { numeric: true }));

export default { periods, language, kids, adults, dance, enrichmentRows };
