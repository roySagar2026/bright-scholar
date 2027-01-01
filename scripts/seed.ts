import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { blockDefinitions } from "../src/lib/blocks/registry";
import { count } from "drizzle-orm";
import type { PgTable } from "drizzle-orm/pg-core";
import { getDb, getPool } from "../src/db";
import * as s from "../src/db/schema";
import { fromIstInputValue, toIstDateValue } from "../src/lib/format";

const db = getDb();

async function isEmpty(table: PgTable, name: string): Promise<boolean> {
  const [row] = await db.select({ value: count() }).from(table);
  const empty = (row?.value ?? 0) === 0;
  console.log(empty ? `+ ${name}: seeding` : `- ${name}: already has data, skipped`);
  return empty;
}

async function seedSiteSettings() {
  if (!(await isEmpty(s.siteSettings, "site_settings"))) return;
  await db.insert(s.siteSettings).values({
    id: 1,
    schoolName: "AGM INTL SCHOOL",
    tagline: "Small Steps, Big Dreams",
    address: "Demo Road, Cooch Behar, West Bengal 736101, India",
    addressLocality: "Cooch Behar",
    addressRegion: "West Bengal",
    postalCode: "736101",
    mapEmbedUrl: "https://maps.google.com/maps?q=Cooch%20Behar%2C%20West%20Bengal&output=embed",
    phones: ["+91 XXXXXXXXXX"],
    emails: ["info@brightscholar.example"],
    socialLinks: [
      { platform: "facebook", url: "https://www.facebook.com/" },
      { platform: "instagram", url: "https://www.instagram.com/" },
      { platform: "youtube", url: "https://www.youtube.com/" },
    ],
    topBarItems: [
      { type: "address", label: "Demo Road, Cooch Behar" },
      { type: "phone", label: "+91 XXXXXXXXXX", href: "tel:+91XXXXXXXXXX" },
      {
        type: "email",
        label: "info@brightscholar.example",
        href: "mailto:info@brightscholar.example",
      },
    ],
    brandColors: { primary: "#0f2f66", accent: "#f5b50a", trust: "#0b7a6e" },
    footerText: "AGM INTL SCHOOL nurtures curious, confident and caring children in Cooch Behar.",
    accreditation: "Demo text: affiliation and recognition details will be added by the school.",
    qcCountryCode: "91",
    qcCallNumber: "XXXXXXXXXX",
    qcWhatsappNumber: "XXXXXXXXXX",
    qcSchoolEmail: "info@brightscholar.example",
  });
}

const classSeeds = [
  [
    "play-group",
    "Play Group",
    "2+ years",
    "Gentle first steps into school life through play, songs and sensory activities.",
  ],
  [
    "pre-nursery",
    "Pre-Nursery",
    "3+ years",
    "Early letters, numbers and routines taught through stories, art and group play.",
  ],
  [
    "nursery",
    "Nursery",
    "4+ years",
    "Building reading, writing and number readiness with joyful, hands-on learning.",
  ],
  [
    "standard-i",
    "Standard I",
    "5+ years",
    "A structured start to formal learning with English, maths, EVS and creative subjects.",
  ],
  [
    "standard-ii",
    "Standard II",
    "6+ years",
    "Growing independence in reading, writing, problem solving and teamwork.",
  ],
] as const;

const outcomesBySlug: Record<string, string[]> = {
  "play-group": [
    "Builds comfort and confidence away from home",
    "Develops listening and early speech",
    "Strengthens fine and gross motor skills",
  ],
  "pre-nursery": [
    "Recognises letters, numbers and colours",
    "Follows simple routines and instructions",
    "Learns to share and play with friends",
  ],
  nursery: [
    "Reads and writes early letters and numbers",
    "Expresses ideas in short sentences",
    "Shows curiosity about the world around them",
  ],
  "standard-i": [
    "Reads simple passages with understanding",
    "Performs basic addition and subtraction",
    "Develops good study habits and discipline",
  ],
  "standard-ii": [
    "Writes short paragraphs independently",
    "Solves simple word problems",
    "Works confidently in groups and presentations",
  ],
};

const curricular = [
  "Music and dance",
  "Art and craft",
  "Outdoor games",
  "Storytelling circle",
  "Annual day and sports day",
];

const subjectsBySlug: Record<string, [string, string[]][]> = {
  "play-group": [
    ["Rhymes and Songs", ["Action rhymes", "Music and movement", "Counting songs"]],
    ["Pre-writing Skills", ["Lines and curves", "Finger painting", "Clay play"]],
    ["Colours and Shapes", ["Primary colours", "Circle, square, triangle", "Sorting games"]],
    ["Sensory Play", ["Sand and water play", "Texture boxes", "Sound games"]],
  ],
  "pre-nursery": [
    ["English Readiness", ["Letter sounds A to M", "Picture reading", "Listening stories"]],
    ["Numbers", ["Counting 1 to 10", "More and less", "Number rhymes"]],
    ["Art and Craft", ["Colouring within lines", "Paper tearing", "Simple collage"]],
    ["Environmental Awareness", ["My family", "Animals and birds", "Fruits and vegetables"]],
  ],
  nursery: [
    ["English", ["Alphabets A to Z", "Phonics", "Three-letter words"]],
    ["Numbers", ["Counting 1 to 50", "Writing 1 to 20", "Simple patterns"]],
    ["General Awareness", ["Seasons", "Transport", "Good habits"]],
    ["Art and Craft", ["Drawing basic shapes", "Paper folding", "Colour mixing"]],
  ],
  "standard-i": [
    ["English", ["Reading short passages", "Nouns and verbs", "Simple sentences"]],
    ["Mathematics", ["Numbers up to 100", "Addition and subtraction", "Shapes and measurement"]],
    ["Environmental Studies", ["Plants and animals", "Our neighbourhood", "Health and hygiene"]],
    ["Computer Basics", ["Parts of a computer", "Mouse and keyboard", "Simple paint activity"]],
  ],
  "standard-ii": [
    ["English", ["Comprehension", "Paragraph writing", "Tenses and punctuation"]],
    ["Mathematics", ["Numbers up to 1000", "Multiplication tables", "Time and money"]],
    ["Environmental Studies", ["Water and weather", "Food and nutrition", "Safety rules"]],
    ["Computer Basics", ["Typing practice", "Drawing tools", "Safe internet habits"]],
  ],
};

const tuitionBySlug: Record<string, number> = {
  "play-group": 1800,
  "pre-nursery": 2000,
  nursery: 2200,
  "standard-i": 2600,
  "standard-ii": 2800,
};

async function seedClasses() {
  if (!(await isEmpty(s.classes, "classes (with fees and syllabus)"))) return;

  const rows = await db
    .insert(s.classes)
    .values(
      classSeeds.map(([slug, name, ageLabel, shortDescription], position) => ({
        slug,
        name,
        ageLabel,
        shortDescription,
        overview: `${name} is designed for children aged ${ageLabel}. This is demo content that the school will replace.`,
        outcomes: outcomesBySlug[slug] ?? [],
        curricular,
        position,
      })),
    )
    .returning({ id: s.classes.id, slug: s.classes.slug });

  const feeRows: (typeof s.classFeeItems.$inferInsert)[] = [];
  const subjectRows: (typeof s.classSyllabusSubjects.$inferInsert)[] = [];

  for (const { id, slug } of rows) {
    const isStandard = slug.startsWith("standard");
    const fees: Omit<typeof s.classFeeItems.$inferInsert, "classId" | "position">[] = [
      { category: "admission", label: "Admission fee", amountInr: 5000, frequency: "one_time" },
      {
        category: "tuition",
        label: "Tuition fee",
        amountInr: tuitionBySlug[slug] ?? 2000,
        frequency: "monthly",
      },
      { category: "activity", label: "Annual charges", amountInr: 3000, frequency: "annual" },
      {
        category: "uniform",
        label: "Uniform set",
        amountInr: 2500,
        frequency: "one_time",
        note: "Demo price",
      },
      ...(isStandard
        ? [
            {
              category: "lab" as const,
              label: "Computer and science lab fee",
              amountInr: 300,
              frequency: "quarterly" as const,
            },
          ]
        : []),
      {
        category: "transport",
        label: "School bus",
        amountInr: 1200,
        frequency: "monthly",
        isOptional: true,
        note: "Depends on distance",
      },
    ];
    fees.forEach((fee, position) => feeRows.push({ ...fee, classId: id, position }));

    (subjectsBySlug[slug] ?? []).forEach(([subject, topics], position) =>
      subjectRows.push({ classId: id, subject, topics, position }),
    );
  }

  await db.insert(s.classFeeItems).values(feeRows);
  await db.insert(s.classSyllabusSubjects).values(subjectRows);
}

async function seedFacilities() {
  if (!(await isEmpty(s.facilities, "facilities"))) return;
  const items: [string, string, string, string][] = [
    [
      "spacious-classrooms",
      "Spacious Classrooms",
      "School",
      "Bright, airy rooms with child-friendly furniture.",
    ],
    [
      "computer-lab",
      "Computer Lab",
      "Monitor",
      "Age-appropriate digital skills in a supervised lab.",
    ],
    ["science-lab", "Science Lab", "FlaskConical", "Simple experiments that spark curiosity."],
    ["library", "Library", "Library", "A quiet corner with picture books and story hours."],
    ["playground", "Playground", "Volleyball", "Safe outdoor play and sports activities."],
    ["cctv-security", "CCTV Security", "Cctv", "Campus-wide monitoring for your child's safety."],
    ["transport", "Transport", "Bus", "Safe school bus service with trained staff."],
  ];
  await db.insert(s.facilities).values(
    items.map(([slug, name, iconName, summary], position) => ({
      slug,
      name,
      iconName,
      summary,
      description: `${summary} This is demo text that the school will replace with real details.`,
      position,
    })),
  );
}

async function seedStaff() {
  if (!(await isEmpty(s.staff, "staff"))) return;
  await db.insert(s.staff).values([
    {
      name: "Demo Name",
      roleTitle: "Founder and Chairperson",
      bio: "Demo biography. Replace with the founder's story.",
      group: "leadership",
      position: 0,
    },
    {
      name: "Demo Name",
      roleTitle: "Principal",
      bio: "Demo biography. Replace with the principal's message.",
      group: "leadership",
      position: 1,
    },
    {
      name: "Demo Name",
      roleTitle: "Academic Coordinator",
      bio: "Demo biography. Replace with real details.",
      group: "leadership",
      position: 2,
    },
  ]);
}

async function seedTestimonials() {
  if (!(await isEmpty(s.testimonials, "testimonials"))) return;
  await db.insert(s.testimonials).values([
    {
      authorName: "Demo Parent",
      authorRelation: "Parent of a Nursery student",
      quote: "Demo review: the teachers are caring and my child looks forward to school every day.",
      rating: 5,
      position: 0,
    },
    {
      authorName: "Demo Parent",
      authorRelation: "Parent of a Standard I student",
      quote: "Demo review: a safe campus and a good balance of study and play.",
      rating: 5,
      position: 1,
    },
    {
      authorName: "Demo Parent",
      authorRelation: "Parent of a Play Group student",
      quote: "Demo review: the staff made the first school days easy for us.",
      rating: 5,
      position: 2,
    },
  ]);
}

async function seedFaqs() {
  if (!(await isEmpty(s.faqs, "faqs"))) return;
  const items: [string, string, string][] = [
    [
      "How do I apply for admission?",
      "Fill in the online admission form on the Admissions page or visit the school office. After we receive it, the school contacts you to arrange a short parent meeting and campus visit. Demo answer: the school will replace this text.",
      "admissions",
    ],
    [
      "What is the age requirement for each class?",
      "Play Group accepts children aged 2+, Pre-Nursery 3+, Nursery 4+, Standard I 5+ and Standard II 6+ years. Age is counted as completed years as on the start of the academic session. Demo answer.",
      "admissions",
    ],
    [
      "What are the school timings?",
      "Demo answer: school timings will be added by the school. Younger classes usually have shorter days, and the office is open on working days for enquiries and admissions.",
      "general",
    ],
    [
      "Is school transport available?",
      "Yes. A school bus service is available on selected routes in and around Cooch Behar for an additional monthly fee. Contact the office to check your route. Demo answer.",
      "transport",
    ],
    [
      "How is my child's safety ensured?",
      "The campus has CCTV monitoring, a controlled entry gate and trained staff on every floor and in every bus. Children are handed over only to authorised guardians. Demo answer.",
      "safety",
    ],
  ];
  await db.insert(s.faqs).values(
    items.map(([question, answer, category], position) => ({
      question,
      answer,
      category,
      position,
    })),
  );
}

async function seedNotices() {
  if (!(await isEmpty(s.notices, "notices"))) return;
  const now = new Date();
  await db.insert(s.notices).values([
    {
      slug: "admissions-open-2027-28",
      title: "Admissions Open for 2027-28",
      excerpt: "Limited seats are available for the upcoming academic session.",
      body: "Demo notice. Admissions are open for Play Group to Standard II. Visit the school office or apply online.",
      isPinned: true,
      status: "published",
      publishedAt: now,
    },
    {
      slug: "annual-day-celebration",
      title: "Annual Day Celebration",
      excerpt: "Join us for an evening of performances by our students.",
      body: "Demo notice. Date and venue will be announced by the school.",
      status: "published",
      publishedAt: now,
    },
  ]);
}

async function seedPages() {
  if (!(await isEmpty(s.pages, "pages"))) return;
  const items: [string, string, string, string][] = [
    ["home", "", "Home", "AGM INTL SCHOOL | Play Group to Standard II in Cooch Behar"],
    ["about", "about", "About Us", "About AGM INTL SCHOOL"],
    ["academics-course", "academics/course", "Courses", "Courses and Outcomes"],
    ["academics-fees", "academics/fees", "Fee Structure", "Fee Structure"],
    ["academics-syllabus", "academics/syllabus", "Syllabus", "Syllabus by Class"],
    ["facilities", "facilities", "Facilities", "School Facilities"],
    ["admissions", "admissions", "Admissions", "Admissions Open"],
    ["contact", "contact", "Contact Us", "Contact AGM INTL SCHOOL"],
    ["gallery", "gallery", "Gallery", "Photo Gallery"],
  ];
  await db.insert(s.pages).values(
    items.map(([key, slug, title, seoTitle]) => ({
      key,
      slug,
      title,
      seoTitle,
      seoDescription: `${seoTitle}. AGM INTL SCHOOL is a school in Cooch Behar for children from Play Group to Standard II.`,
      status: "published" as const,
      publishedAt: new Date(),
    })),
  );
}

async function seedNavigation() {
  if (!(await isEmpty(s.navItems, "nav_items"))) return;

  const header = [
    { label: "Home", href: "/" },
    { label: "About Us", href: "/about" },
    {
      label: "Academics",
      href: "/academics/course",
      children: [
        { label: "Course", href: "/academics/course" },
        { label: "Fee Structure", href: "/academics/fees" },
        { label: "Syllabus", href: "/academics/syllabus" },
      ],
    },
    { label: "Admissions", href: "/admissions" },
    { label: "Facilities", href: "/facilities" },
    { label: "Gallery", href: "/gallery" },
    { label: "Contact", href: "/contact" },
  ];

  for (const [position, item] of header.entries()) {
    const [parent] = await db
      .insert(s.navItems)
      .values({ menu: "header", label: item.label, href: item.href, position })
      .returning({ id: s.navItems.id });
    if (parent && item.children) {
      await db.insert(s.navItems).values(
        item.children.map((child, childPosition) => ({
          menu: "header" as const,
          parentId: parent.id,
          label: child.label,
          href: child.href,
          position: childPosition,
        })),
      );
    }
  }

  const footer = [
    { label: "Home", href: "/" },
    { label: "About Us", href: "/about" },
    { label: "Academics", href: "/academics/course" },
    { label: "Admissions", href: "/admissions" },
    { label: "Gallery", href: "/gallery" },
    { label: "Contact", href: "/contact" },
  ];
  await db
    .insert(s.navItems)
    .values(footer.map((item, position) => ({ menu: "footer" as const, ...item, position })));
}

function block(type: keyof typeof blockDefinitions, override: Record<string, unknown> = {}) {
  return {
    id: randomUUID(),
    type,
    visible: true,
    data: { ...structuredClone(blockDefinitions[type].defaults), ...override } as Record<
      string,
      unknown
    >,
  };
}

async function seedHomeBlocks() {
  const [home] = await db.select().from(s.pages).where(eq(s.pages.key, "home")).limit(1);
  if (!home || home.draftBlocks.length > 0 || home.publishedBlocks.length > 0) {
    console.log("- home sections: already set, skipped");
    return;
  }
  console.log("+ home sections: seeding all home page sections");

  const blocks = [
    block("hero"),
    block("featureStrip"),
    block("answerSection"),
    block("about"),
    block("facilitiesGrid"),
    block("classesShowcase"),
    block("photoSlider", {
      eyebrow: "Campus life",
      heading: "A Day at Our School",
      intro: "Moments from our classrooms, playground and celebrations.",
    }),
    block("ctaBanner"),
    block("galleryStrip"),
    block("testimonialsSlider"),
  ];

  await db
    .update(s.pages)
    .set({
      draftBlocks: blocks,
      publishedBlocks: blocks,
      status: "published",
      publishedAt: new Date(),
    })
    .where(eq(s.pages.id, home.id));
}

async function seedAboutBlocks() {
  const [about] = await db.select().from(s.pages).where(eq(s.pages.key, "about")).limit(1);
  if (!about || about.draftBlocks.length > 0 || about.publishedBlocks.length > 0) {
    console.log("- about sections: already set, skipped");
    return;
  }
  console.log("+ about sections: seeding founder story, school overview and leadership");

  const blocks = (["founderStory", "schoolOverview", "leadershipTeam"] as const).map((type) => ({
    id: randomUUID(),
    type,
    visible: true,
    data: structuredClone(blockDefinitions[type].defaults) as Record<string, unknown>,
  }));

  await db
    .update(s.pages)
    .set({
      draftBlocks: blocks,
      publishedBlocks: blocks,
      status: "published",
      publishedAt: new Date(),
    })
    .where(eq(s.pages.id, about.id));
}

async function seedAcademicsBlocks() {
  const setups: [
    string,
    ("photoSlider" | "courseDetails" | "feeStructure" | "syllabusAccordion")[],
  ][] = [
    ["academics-course", ["photoSlider", "courseDetails"]],
    ["academics-fees", ["photoSlider", "feeStructure"]],
    ["academics-syllabus", ["photoSlider", "syllabusAccordion"]],
  ];

  for (const [key, types] of setups) {
    const [page] = await db.select().from(s.pages).where(eq(s.pages.key, key)).limit(1);
    if (!page || page.draftBlocks.length > 0 || page.publishedBlocks.length > 0) {
      console.log(`- ${key} sections: already set, skipped`);
      continue;
    }
    console.log(`+ ${key} sections: seeding`);
    const blocks = types.map((type) => ({
      id: randomUUID(),
      type,
      visible: true,
      data: structuredClone(blockDefinitions[type].defaults) as Record<string, unknown>,
    }));
    await db
      .update(s.pages)
      .set({
        draftBlocks: blocks,
        publishedBlocks: blocks,
        status: "published",
        publishedAt: new Date(),
      })
      .where(eq(s.pages.id, page.id));
  }
}

async function seedFacilitiesPage() {
  const [page] = await db.select().from(s.pages).where(eq(s.pages.key, "facilities")).limit(1);
  if (!page || page.draftBlocks.length > 0 || page.publishedBlocks.length > 0) {
    console.log("- facilities sections: already set, skipped");
    return;
  }
  console.log("+ facilities sections: seeding slider, detailed facilities and banner");

  const blocks = (["photoSlider", "facilitiesDetail", "ctaBanner"] as const).map((type) => ({
    id: randomUUID(),
    type,
    visible: true,
    data: structuredClone(blockDefinitions[type].defaults) as Record<string, unknown>,
  }));

  await db
    .update(s.pages)
    .set({
      draftBlocks: blocks,
      publishedBlocks: blocks,
      status: "published",
      publishedAt: new Date(),
    })
    .where(eq(s.pages.id, page.id));
}

async function seedAdmissionsPage() {
  const [page] = await db.select().from(s.pages).where(eq(s.pages.key, "admissions")).limit(1);
  if (!page || page.draftBlocks.length > 0 || page.publishedBlocks.length > 0) {
    console.log("- admissions sections: already set, skipped");
    return;
  }
  console.log("+ admissions sections: seeding slider, answer, application form and FAQs");

  const blocks = [
    block("photoSlider"),
    block("answerSection", {
      question: "How do I apply for admission at AGM INTL SCHOOL?",
      answer:
        "Fill in the online application form on this page with the student, parent and class details. Our admissions team then contacts you by phone to answer questions and arrange a school visit. After the visit, you submit the required documents and the fees to confirm the seat for the new session.",
    }),
    block("eventsList", {
      eyebrow: "Admissions",
      heading: "Important Admission Dates",
      filter: "all",
      count: "6",
    }),
    block("admissionForm"),
    block("faqSection", {
      eyebrow: "FAQs",
      heading: "Admission Questions",
      category: "admissions",
    }),
  ];

  await db
    .update(s.pages)
    .set({
      draftBlocks: blocks,
      publishedBlocks: blocks,
      status: "published",
      publishedAt: new Date(),
    })
    .where(eq(s.pages.id, page.id));
}

async function seedContactPage() {
  const [page] = await db.select().from(s.pages).where(eq(s.pages.key, "contact")).limit(1);
  if (!page || page.draftBlocks.length > 0 || page.publishedBlocks.length > 0) {
    console.log("- contact sections: already set, skipped");
    return;
  }
  console.log("+ contact sections: seeding map and message form");

  const blocks = (["contactSection"] as const).map((type) => ({
    id: randomUUID(),
    type,
    visible: true,
    data: structuredClone(blockDefinitions[type].defaults) as Record<string, unknown>,
  }));

  await db
    .update(s.pages)
    .set({
      draftBlocks: blocks,
      publishedBlocks: blocks,
      status: "published",
      publishedAt: new Date(),
    })
    .where(eq(s.pages.id, page.id));
}

async function seedGalleryPage() {
  const [page] = await db.select().from(s.pages).where(eq(s.pages.key, "gallery")).limit(1);
  if (!page || page.draftBlocks.length > 0 || page.publishedBlocks.length > 0) {
    console.log("- gallery sections: already set, skipped");
    return;
  }
  console.log("+ gallery sections: seeding album grid");

  const blocks = (["galleryAlbums"] as const).map((type) => ({
    id: randomUUID(),
    type,
    visible: true,
    data: structuredClone(blockDefinitions[type].defaults) as Record<string, unknown>,
  }));

  await db
    .update(s.pages)
    .set({
      draftBlocks: blocks,
      publishedBlocks: blocks,
      status: "published",
      publishedAt: new Date(),
    })
    .where(eq(s.pages.id, page.id));
}

async function seedNoticesAndFaqsPages() {
  const setups = [
    { key: "notices", slug: "notices", title: "Notices and News", block: "noticesList" as const },
    { key: "faqs", slug: "faqs", title: "FAQs", block: "faqSection" as const },
  ];

  for (const setup of setups) {
    const blocks = [
      {
        id: randomUUID(),
        type: setup.block,
        visible: true,
        data: structuredClone(blockDefinitions[setup.block].defaults) as Record<string, unknown>,
      },
    ];
    const [page] = await db.select().from(s.pages).where(eq(s.pages.key, setup.key)).limit(1);

    if (!page) {
      console.log(`+ ${setup.key} page: creating`);
      await db.insert(s.pages).values({
        key: setup.key,
        slug: setup.slug,
        title: setup.title,
        seoTitle: setup.title,
        seoDescription: `${setup.title} from AGM INTL SCHOOL, a school in Cooch Behar for children from Play Group to Standard II.`,
        draftBlocks: blocks,
        publishedBlocks: blocks,
        status: "published",
        publishedAt: new Date(),
      });
    } else if (page.draftBlocks.length === 0 && page.publishedBlocks.length === 0) {
      console.log(`+ ${setup.key} sections: seeding`);
      await db
        .update(s.pages)
        .set({
          draftBlocks: blocks,
          publishedBlocks: blocks,
          status: "published",
          publishedAt: new Date(),
        })
        .where(eq(s.pages.id, page.id));
    } else {
      console.log(`- ${setup.key} sections: already set, skipped`);
    }
  }
}

async function seedRedirects() {
  if (!(await isEmpty(s.redirects, "redirects"))) return;
  await db.insert(s.redirects).values([
    { fromPath: "/about-us", toPath: "/about", statusCode: 301 },
    { fromPath: "/admission", toPath: "/admissions", statusCode: 301 },
    { fromPath: "/contact-us", toPath: "/contact", statusCode: 301 },
  ]);
}

async function seedEvents() {
  if (!(await isEmpty(s.events, "events"))) return;

  const day = (offset: number) =>
    toIstDateValue(new Date(Date.now() + offset * 24 * 60 * 60 * 1000));
  const at = (offset: number, time: string) => fromIstInputValue(`${day(offset)}T${time}`);

  await db.insert(s.events).values([
    {
      title: "Admissions open for the 2027-28 session",
      kind: "admission",
      description: "Demo dates. Change them in Admin, Events and dates.",
      startsAt: at(0, "00:00"),
      endsAt: at(90, "00:00"),
      isAllDay: true,
      venue: "School office",
      linkHref: "/admissions",
    },
    {
      title: "Open day and campus tour",
      kind: "open_day",
      description: "Meet the teachers, see the classrooms and ask your questions. Demo date.",
      startsAt: at(14, "10:00"),
      endsAt: at(14, "13:00"),
      venue: "School campus",
      linkHref: "/contact",
    },
    {
      title: "Parent orientation for new admissions",
      kind: "event",
      description:
        "A short meeting to explain routines, uniforms and school communication. Demo date.",
      startsAt: at(45, "11:00"),
      endsAt: at(45, "12:30"),
    },
  ]);
}

async function main() {
  console.log("Seeding demo data...");
  await seedSiteSettings();
  await seedClasses();
  await seedFacilities();
  await seedStaff();
  await seedTestimonials();
  await seedFaqs();
  await seedNotices();
  await seedPages();
  await seedHomeBlocks();
  await seedAboutBlocks();
  await seedAcademicsBlocks();
  await seedFacilitiesPage();
  await seedAdmissionsPage();
  await seedContactPage();
  await seedGalleryPage();
  await seedNoticesAndFaqsPages();
  await seedRedirects();
  await seedEvents();
  await seedNavigation();
  console.log("Done.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => getPool().end());
