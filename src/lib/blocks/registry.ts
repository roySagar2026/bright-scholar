import { z } from "zod";
import { ICON_NAMES, ICON_OPTIONS } from "./icon-names";

interface BaseField {
  name: string;
  label: string;
  hint?: string;
}

interface SelectOption {
  value: string;
  label: string;
}

export type ItemFieldDef =
  | (BaseField & { kind: "text"; placeholder?: string })
  | (BaseField & { kind: "select"; options: readonly SelectOption[] });

export type FieldDef =
  | (BaseField & { kind: "text"; placeholder?: string })
  | (BaseField & { kind: "textarea"; rows?: number; wordMeter?: { min: number; max: number } })
  | (BaseField & { kind: "select"; options: readonly SelectOption[] })
  | (BaseField & { kind: "media" })
  | (BaseField & { kind: "mediaList"; max: number })
  | (BaseField & {
      kind: "list";
      itemLabel: string;
      max: number;
      itemFields: readonly ItemFieldDef[];
      newItem: Record<string, string>;
    });

export interface BlockDefinition {
  label: string;
  description: string;
  schema: z.ZodType;
  defaults: Record<string, unknown>;
  fields: readonly FieldDef[];
}

const optionalLink = z
  .string()
  .trim()
  .max(300, "Link is too long")
  .refine(
    (value) =>
      value === "" ||
      (value.startsWith("/") && !value.startsWith("//")) ||
      /^https:\/\//i.test(value),
    "Link must start with / (a page on this site) or https://",
  );

const optionalImage = z.union([z.uuid(), z.literal("")]);

export const richTextSchema = z.object({
  heading: z.string().trim().max(120, "Heading must be 120 characters or fewer"),
  body: z
    .string()
    .trim()
    .min(1, "Write some text")
    .max(5000, "Text must be 5000 characters or fewer"),
  width: z.enum(["narrow", "wide"]),
});
export type RichTextData = z.infer<typeof richTextSchema>;

export const quickContactRowSchema = z.object({
  heading: z
    .string()
    .trim()
    .min(1, "Enter a heading")
    .max(120, "Heading must be 120 characters or fewer"),
  intro: z.string().trim().max(300, "Intro must be 300 characters or fewer"),
});
export type QuickContactRowData = z.infer<typeof quickContactRowSchema>;

// ─── Hero ─────────────────────────────────────────────────────────────────────

export const heroSchema = z.object({
  eyebrow: z.string().trim().max(60, "Small label must be 60 characters or fewer"),
  headline: z
    .string()
    .trim()
    .min(1, "Enter the main headline")
    .max(80, "Headline must be 80 characters or fewer"),
  highlight: z.string().trim().max(80, "Highlighted line must be 80 characters or fewer"),
  text: z.string().trim().max(300, "Text must be 300 characters or fewer"),
  primaryLabel: z.string().trim().max(30, "Button text must be 30 characters or fewer"),
  primaryHref: optionalLink,
  secondaryLabel: z.string().trim().max(30, "Button text must be 30 characters or fewer"),
  secondaryHref: optionalLink,
  imageId: optionalImage,
});
export type HeroData = z.infer<typeof heroSchema>;

// ─── Feature strip ────────────────────────────────────────────────────────────

export const featureStripSchema = z.object({
  items: z
    .array(
      z.object({
        icon: z.enum(ICON_NAMES),
        title: z
          .string()
          .trim()
          .min(1, "Enter a title")
          .max(40, "Title must be 40 characters or fewer"),
        text: z.string().trim().max(80, "Text must be 80 characters or fewer"),
      }),
    )
    .min(1, "Add at least one item")
    .max(6, "At most 6 items"),
});
export type FeatureStripData = z.infer<typeof featureStripSchema>;

// ─── About ────────────────────────────────────────────────────────────────────

export const aboutSchema = z.object({
  eyebrow: z.string().trim().max(60, "Small label must be 60 characters or fewer"),
  heading: z
    .string()
    .trim()
    .min(1, "Enter a heading")
    .max(100, "Heading must be 100 characters or fewer"),
  body: z.string().trim().max(1500, "Text must be 1500 characters or fewer"),
  bullets: z
    .array(
      z.object({
        text: z
          .string()
          .trim()
          .min(1, "Enter the point")
          .max(100, "Each point must be 100 characters or fewer"),
      }),
    )
    .max(6, "At most 6 points"),
  ctaLabel: z.string().trim().max(30, "Button text must be 30 characters or fewer"),
  ctaHref: optionalLink,
  callout: z.string().trim().max(60, "Callout must be 60 characters or fewer"),
  imageId: optionalImage,
});
export type AboutData = z.infer<typeof aboutSchema>;

// ─── Facilities grid, Classes showcase (content comes from collections) ───────

const sectionIntroShape = {
  eyebrow: z.string().trim().max(60, "Small label must be 60 characters or fewer"),
  heading: z
    .string()
    .trim()
    .min(1, "Enter a heading")
    .max(100, "Heading must be 100 characters or fewer"),
  intro: z.string().trim().max(300, "Intro must be 300 characters or fewer"),
  ctaLabel: z.string().trim().max(30, "Button text must be 30 characters or fewer"),
  ctaHref: optionalLink,
};

export const facilitiesGridSchema = z.object(sectionIntroShape);
export type FacilitiesGridData = z.infer<typeof facilitiesGridSchema>;

export const classesShowcaseSchema = z.object(sectionIntroShape);
export type ClassesShowcaseData = z.infer<typeof classesShowcaseSchema>;

const sectionIntroFields = [
  { name: "eyebrow", label: "Small label", kind: "text" },
  { name: "heading", label: "Heading", kind: "text" },
  { name: "intro", label: "Intro text", kind: "textarea", rows: 2 },
  { name: "ctaLabel", label: "Button text (leave empty for no button)", kind: "text" },
  { name: "ctaHref", label: "Button link", kind: "text", placeholder: "/facilities" },
] as const satisfies readonly FieldDef[];

// ─── Call-to-action banner ────────────────────────────────────────────────────

export const ctaBannerSchema = z.object({
  badge: z.string().trim().max(30, "Pill text must be 30 characters or fewer"),
  heading: z
    .string()
    .trim()
    .min(1, "Enter a heading")
    .max(80, "Heading must be 80 characters or fewer"),
  text: z.string().trim().max(200, "Text must be 200 characters or fewer"),
  buttonLabel: z.string().trim().max(30, "Button text must be 30 characters or fewer"),
  buttonHref: optionalLink,
  imageId: optionalImage,
});
export type CtaBannerData = z.infer<typeof ctaBannerSchema>;

// ─── Gallery strip, Testimonials slider ───────────────────────────────────────

export const galleryStripSchema = z.object({
  eyebrow: z.string().trim().max(60, "Small label must be 60 characters or fewer"),
  heading: z
    .string()
    .trim()
    .min(1, "Enter a heading")
    .max(100, "Heading must be 100 characters or fewer"),
  intro: z.string().trim().max(300, "Intro must be 300 characters or fewer"),
  photos: z.array(z.uuid()).max(8, "At most 8 photos"),
  ctaLabel: z.string().trim().max(30, "Button text must be 30 characters or fewer"),
  ctaHref: optionalLink,
});
export type GalleryStripData = z.infer<typeof galleryStripSchema>;

export const testimonialsSliderSchema = z.object({
  eyebrow: z.string().trim().max(60, "Small label must be 60 characters or fewer"),
  heading: z
    .string()
    .trim()
    .min(1, "Enter a heading")
    .max(100, "Heading must be 100 characters or fewer"),
  intro: z.string().trim().max(300, "Intro must be 300 characters or fewer"),
});
export type TestimonialsSliderData = z.infer<typeof testimonialsSliderSchema>;

// ─── About page sections ──────────────────────────────────────────────────────

export const founderStorySchema = z.object({
  eyebrow: z.string().trim().max(60, "Small label must be 60 characters or fewer"),
  heading: z
    .string()
    .trim()
    .min(1, "Enter a heading")
    .max(100, "Heading must be 100 characters or fewer"),
  body: z
    .string()
    .trim()
    .min(1, "Write the story")
    .max(3000, "Story must be 3000 characters or fewer"),
  founderName: z.string().trim().max(80, "Name must be 80 characters or fewer"),
  founderRole: z.string().trim().max(80, "Role must be 80 characters or fewer"),
  purposeTitle: z.string().trim().max(60, "Title must be 60 characters or fewer"),
  purposeText: z.string().trim().max(600, "Purpose must be 600 characters or fewer"),
  imageId: optionalImage,
});
export type FounderStoryData = z.infer<typeof founderStorySchema>;

export const schoolOverviewSchema = z.object({
  eyebrow: z.string().trim().max(60, "Small label must be 60 characters or fewer"),
  heading: z
    .string()
    .trim()
    .min(1, "Enter a heading")
    .max(100, "Heading must be 100 characters or fewer"),
  body: z.string().trim().max(2000, "Text must be 2000 characters or fewer"),
  mission: z.string().trim().max(400, "Mission must be 400 characters or fewer"),
  vision: z.string().trim().max(400, "Vision must be 400 characters or fewer"),
  stats: z
    .array(
      z.object({
        value: z
          .string()
          .trim()
          .min(1, "Enter the number")
          .max(12, "Number must be 12 characters or fewer"),
        label: z
          .string()
          .trim()
          .min(1, "Enter the label")
          .max(40, "Label must be 40 characters or fewer"),
      }),
    )
    .max(4, "At most 4 highlights"),
});
export type SchoolOverviewData = z.infer<typeof schoolOverviewSchema>;

export const leadershipTeamSchema = z.object({
  eyebrow: z.string().trim().max(60, "Small label must be 60 characters or fewer"),
  heading: z
    .string()
    .trim()
    .min(1, "Enter a heading")
    .max(100, "Heading must be 100 characters or fewer"),
  intro: z.string().trim().max(300, "Intro must be 300 characters or fewer"),
});
export type LeadershipTeamData = z.infer<typeof leadershipTeamSchema>;

// ─── Academics sections ───────────────────────────────────────────────────────

export const MAX_SLIDER_PHOTOS = 30;

export const photoSliderSchema = z.object({
  eyebrow: z.string().trim().max(60, "Small label must be 60 characters or fewer").default(""),
  heading: z.string().trim().max(100, "Heading must be 100 characters or fewer").default(""),
  intro: z.string().trim().max(300, "Intro must be 300 characters or fewer").default(""),
  photos: z.array(z.uuid()).max(MAX_SLIDER_PHOTOS, `At most ${MAX_SLIDER_PHOTOS} photos`),
  caption: z.string().trim().max(80, "Caption must be 80 characters or fewer"),
  autoplay: z.enum(["on", "off"]),
});
export type PhotoSliderData = z.infer<typeof photoSliderSchema>;

const academicsIntro = {
  eyebrow: z.string().trim().max(60, "Small label must be 60 characters or fewer").default(""),
  heading: z
    .string()
    .trim()
    .min(1, "Enter a heading")
    .max(100, "Heading must be 100 characters or fewer"),
  intro: z.string().trim().max(300, "Intro must be 300 characters or fewer"),
};

export const courseDetailsSchema = z.object(academicsIntro);
export type CourseDetailsData = z.infer<typeof courseDetailsSchema>;

export const feeStructureSchema = z.object({
  ...academicsIntro,
  note: z.string().trim().max(400, "Note must be 400 characters or fewer"),
});
export type FeeStructureData = z.infer<typeof feeStructureSchema>;

export const syllabusAccordionSchema = z.object({
  ...academicsIntro,
  note: z.string().trim().max(400, "Note must be 400 characters or fewer"),
});
export type SyllabusAccordionData = z.infer<typeof syllabusAccordionSchema>;

// ─── Facilities page ──────────────────────────────────────────────────────────

export const facilitiesDetailSchema = z.object(academicsIntro);
export type FacilitiesDetailData = z.infer<typeof facilitiesDetailSchema>;

// ─── Admissions page ──────────────────────────────────────────────────────────

export const admissionFormBlockSchema = z.object({
  eyebrow: z.string().trim().max(60, "Small label must be 60 characters or fewer"),
  heading: z
    .string()
    .trim()
    .min(1, "Enter a heading")
    .max(100, "Heading must be 100 characters or fewer"),
  intro: z.string().trim().max(400, "Intro must be 400 characters or fewer"),
  stepsHeading: z.string().trim().max(60, "Title must be 60 characters or fewer"),
  steps: z
    .array(
      z.object({
        title: z
          .string()
          .trim()
          .min(1, "Enter the step title")
          .max(50, "Title must be 50 characters or fewer"),
        text: z.string().trim().max(160, "Text must be 160 characters or fewer"),
      }),
    )
    .max(5, "At most 5 steps"),
  successMessage: z
    .string()
    .trim()
    .min(1, "Enter the thank-you message")
    .max(300, "Message must be 300 characters or fewer"),
});
export type AdmissionFormBlockData = z.infer<typeof admissionFormBlockSchema>;

// ─── Contact page ─────────────────────────────────────────────────────────────

export const contactSectionSchema = z.object({
  eyebrow: z.string().trim().max(60, "Small label must be 60 characters or fewer"),
  heading: z
    .string()
    .trim()
    .min(1, "Enter a heading")
    .max(100, "Heading must be 100 characters or fewer"),
  intro: z.string().trim().max(300, "Intro must be 300 characters or fewer"),
  formTitle: z
    .string()
    .trim()
    .min(1, "Enter the form title")
    .max(60, "Title must be 60 characters or fewer"),
  successMessage: z
    .string()
    .trim()
    .min(1, "Enter the thank-you message")
    .max(300, "Message must be 300 characters or fewer"),
});
export type ContactSectionData = z.infer<typeof contactSectionSchema>;

// ─── Gallery page ─────────────────────────────────────────────────────────────

export const galleryAlbumsSchema = z.object(academicsIntro);
export type GalleryAlbumsData = z.infer<typeof galleryAlbumsSchema>;

// ─── Notices and FAQs ─────────────────────────────────────────────────────────

export const noticesListSchema = z.object({
  ...academicsIntro,
  count: z.enum(["3", "6", "12", "24"]),
  ctaLabel: z.string().trim().max(30, "Button text must be 30 characters or fewer"),
  ctaHref: optionalLink,
});
export type NoticesListData = z.infer<typeof noticesListSchema>;

export const faqSectionSchema = z.object({
  ...academicsIntro,
  category: z
    .string()
    .trim()
    .max(30, "Category must be 30 characters or fewer")
    .regex(
      /^[a-z0-9-]*$/,
      "Use lowercase letters, numbers and dashes only, for example: admissions",
    ),
});
export type FaqSectionData = z.infer<typeof faqSectionSchema>;

// ─── Answer-first section ─────────────────────────────────────────────────────

export const answerSectionSchema = z.object({
  question: z
    .string()
    .trim()
    .min(5, "Enter the question")
    .max(120, "Question must be 120 characters or fewer"),
  answer: z
    .string()
    .trim()
    .min(1, "Write the direct answer")
    .max(600, "The answer must be 600 characters or fewer"),
  details: z.string().trim().max(2000, "Details must be 2000 characters or fewer"),
  sourceLabel: z.string().trim().max(80, "Source name must be 80 characters or fewer"),
  sourceUrl: optionalLink,
});
export type AnswerSectionData = z.infer<typeof answerSectionSchema>;

// ─── Events and admission dates ───────────────────────────────────────────────

export const eventsListSchema = z.object({
  ...academicsIntro,
  filter: z.enum(["all", "admission", "open_day", "event"]),
  count: z.enum(["3", "6", "12"]),
  ctaLabel: z.string().trim().max(30, "Button text must be 30 characters or fewer"),
  ctaHref: optionalLink,
});
export type EventsListData = z.infer<typeof eventsListSchema>;

// ─── registry ─────────────────────────────────────────────────────────────────

export const blockDefinitions = {
  hero: {
    label: "Hero banner",
    description:
      "The big opening section with headline, two buttons and a photo. Use once, at the top.",
    schema: heroSchema,
    defaults: {
      eyebrow: "Welcome to AGM INTL SCHOOL",
      headline: "Building Bright Minds",
      highlight: "for a Better Tomorrow",
      text: "We provide quality education in a safe, positive and inspiring environment in Cooch Behar, helping every child discover their potential.",
      primaryLabel: "Explore Our School",
      primaryHref: "/about",
      secondaryLabel: "Contact Us",
      secondaryHref: "/contact",
      imageId: "",
    } satisfies HeroData,
    fields: [
      { name: "eyebrow", label: "Small label above the headline", kind: "text" },
      { name: "headline", label: "Headline (the page's main title)", kind: "text" },
      { name: "highlight", label: "Highlighted second line (shown in gold)", kind: "text" },
      { name: "text", label: "Short text", kind: "textarea", rows: 3 },
      { name: "primaryLabel", label: "Main button text", kind: "text" },
      {
        name: "primaryHref",
        label: "Main button link",
        kind: "text",
        placeholder: "/about",
        hint: "A page on this site (starting with /) or a full https:// link.",
      },
      { name: "secondaryLabel", label: "Second button text", kind: "text" },
      { name: "secondaryHref", label: "Second button link", kind: "text", placeholder: "/contact" },
      {
        name: "imageId",
        label: "Photo",
        kind: "media",
        hint: "Portrait photos work best. Shown in an arch.",
      },
    ],
  },
  featureStrip: {
    label: "Feature strip",
    description: "A row of short highlights with icons. Place it right after the hero.",
    schema: featureStripSchema,
    defaults: {
      items: [
        {
          icon: "GraduationCap",
          title: "Quality Education",
          text: "Strong academics and life skills",
        },
        {
          icon: "ShieldCheck",
          title: "Safe Environment",
          text: "Your child's safety is our priority",
        },
        { icon: "Users", title: "Caring Teachers", text: "Passionate and dedicated staff" },
        { icon: "Star", title: "Holistic Development", text: "Mind, body and character" },
        { icon: "Handshake", title: "Parent Partnership", text: "Together for a brighter future" },
      ],
    } satisfies FeatureStripData,
    fields: [
      {
        name: "items",
        label: "Highlights",
        kind: "list",
        itemLabel: "highlight",
        max: 6,
        itemFields: [
          { name: "icon", label: "Icon", kind: "select", options: ICON_OPTIONS },
          { name: "title", label: "Title", kind: "text" },
          { name: "text", label: "Short text", kind: "text" },
        ],
        newItem: { icon: "Star", title: "", text: "" },
      },
    ],
  },
  about: {
    label: "About section",
    description: "A welcome message with a photo, a short checklist and a button.",
    schema: aboutSchema,
    defaults: {
      eyebrow: "About Us",
      heading: "Welcome to AGM INTL SCHOOL",
      body: "AGM INTL SCHOOL is committed to providing high-quality early education in Cooch Behar. Our goal is to create a nurturing environment where every child feels valued, encouraged and inspired to reach their full potential.",
      bullets: [
        { text: "Well-structured and modern curriculum" },
        { text: "Focus on academics, character and confidence" },
        { text: "Individual attention and personalised support" },
      ],
      ctaLabel: "Learn More about our school",
      ctaHref: "/about",
      callout: "Small Steps, Big Dreams",
      imageId: "",
    } satisfies AboutData,
    fields: [
      { name: "eyebrow", label: "Small label", kind: "text" },
      { name: "heading", label: "Heading", kind: "text" },
      {
        name: "body",
        label: "Text",
        kind: "textarea",
        rows: 5,
        hint: "Leave a blank line between paragraphs.",
      },
      {
        name: "bullets",
        label: "Checklist points",
        kind: "list",
        itemLabel: "point",
        max: 6,
        itemFields: [{ name: "text", label: "Point", kind: "text" }],
        newItem: { text: "" },
      },
      { name: "ctaLabel", label: "Button text", kind: "text" },
      { name: "ctaHref", label: "Button link", kind: "text", placeholder: "/about" },
      { name: "callout", label: "Callout line on the photo", kind: "text" },
      {
        name: "imageId",
        label: "Photo",
        kind: "media",
        hint: "Landscape or square photos work best. Shown in an arch.",
      },
    ],
  },

  facilitiesGrid: {
    label: "Facilities grid",
    description:
      "An icon grid of your visible Facilities. The list itself is managed as a collection.",
    schema: facilitiesGridSchema,
    defaults: {
      eyebrow: "Campus",
      heading: "Our Facilities",
      intro: "Everything your child needs to learn, play and feel safe.",
      ctaLabel: "See All Facilities",
      ctaHref: "/facilities",
    } satisfies FacilitiesGridData,
    fields: sectionIntroFields,
  },
  classesShowcase: {
    label: "Classes showcase",
    description:
      "Cards for each visible Class with its age group. The list is managed as a collection.",
    schema: classesShowcaseSchema,
    defaults: {
      eyebrow: "Classes",
      heading: "Our Classes",
      intro:
        "We welcome children from 2 years old, with a gentle, well-planned path from Play Group to Standard II.",
      ctaLabel: "View Courses and Fees",
      ctaHref: "/academics/course",
    } satisfies ClassesShowcaseData,
    fields: [
      ...sectionIntroFields.slice(0, 4),
      { name: "ctaHref", label: "Button link", kind: "text", placeholder: "/academics/course" },
    ],
  },
  ctaBanner: {
    label: "Call-to-action banner",
    description: "A bold navy banner with a message and a button, such as Admissions Open.",
    schema: ctaBannerSchema,
    defaults: {
      badge: "New session",
      heading: "Admissions Open",
      text: "Limited seats are available for the upcoming academic session.",
      buttonLabel: "Apply Now",
      buttonHref: "/admissions",
      imageId: "",
    } satisfies CtaBannerData,
    fields: [
      { name: "badge", label: "Small pill (optional)", kind: "text" },
      { name: "heading", label: "Heading", kind: "text" },
      { name: "text", label: "Text", kind: "textarea", rows: 2 },
      { name: "buttonLabel", label: "Button text", kind: "text" },
      { name: "buttonHref", label: "Button link", kind: "text", placeholder: "/admissions" },
      {
        name: "imageId",
        label: "Photo (optional)",
        kind: "media",
        hint: "Landscape photos work best.",
      },
    ],
  },

  galleryStrip: {
    label: "Photo gallery strip",
    description:
      "A row of photos you choose from the media library, with a link to the full gallery.",
    schema: galleryStripSchema,
    defaults: {
      eyebrow: "Gallery",
      heading: "Life at AGM INTL SCHOOL",
      intro: "A glimpse of everyday moments on our campus.",
      photos: [],
      ctaLabel: "View All Photos",
      ctaHref: "/gallery",
    } satisfies GalleryStripData,
    fields: [
      { name: "eyebrow", label: "Small label", kind: "text" },
      { name: "heading", label: "Heading", kind: "text" },
      { name: "intro", label: "Intro text", kind: "textarea", rows: 2 },
      {
        name: "photos",
        label: "Photos",
        kind: "mediaList",
        max: 8,
        hint: "Up to 8 photos, shown in this order. Square crops work best.",
      },
      { name: "ctaLabel", label: "Button text (leave empty for no button)", kind: "text" },
      { name: "ctaHref", label: "Button link", kind: "text", placeholder: "/gallery" },
    ],
  },
  testimonialsSlider: {
    label: "Parent testimonials slider",
    description: "A slider of your visible Testimonials. The reviews are managed as a collection.",
    schema: testimonialsSliderSchema,
    defaults: {
      eyebrow: "Parent Voices",
      heading: "What Parents Say",
      intro: "",
    } satisfies TestimonialsSliderData,
    fields: [
      { name: "eyebrow", label: "Small label", kind: "text" },
      { name: "heading", label: "Heading", kind: "text" },
      { name: "intro", label: "Intro text (optional)", kind: "textarea", rows: 2 },
    ],
  },

  founderStory: {
    label: "Founder story",
    description:
      "Who started the school and why: story, photo and purpose. Use near the top of About Us.",
    schema: founderStorySchema,
    defaults: {
      eyebrow: "Our Story",
      heading: "How AGM INTL SCHOOL Began",
      body: "This is demo text. Replace it with the real story: who started the school, when, and what inspired them.\n\nTell parents about the early days, the first students and the values the school was built on.",
      founderName: "Founder Name",
      founderRole: "Founder and Chairperson",
      purposeTitle: "Why we exist",
      purposeText:
        "Demo text. Describe the purpose of the school in one or two sentences, for example giving every child a joyful, safe and strong start to learning.",
      imageId: "",
    } satisfies FounderStoryData,
    fields: [
      { name: "eyebrow", label: "Small label", kind: "text" },
      { name: "heading", label: "Heading", kind: "text" },
      {
        name: "body",
        label: "Story",
        kind: "textarea",
        rows: 8,
        hint: "Leave a blank line between paragraphs.",
      },
      { name: "founderName", label: "Founder's name", kind: "text" },
      { name: "founderRole", label: "Founder's role", kind: "text" },
      { name: "purposeTitle", label: "Purpose box title", kind: "text" },
      { name: "purposeText", label: "Purpose box text", kind: "textarea", rows: 3 },
      {
        name: "imageId",
        label: "Founder photo",
        kind: "media",
        hint: "Portrait photos work best. Shown in an arch.",
      },
    ],
  },
  schoolOverview: {
    label: "School overview",
    description: "About the school: description, Mission, Vision and a few highlights.",
    schema: schoolOverviewSchema,
    defaults: {
      eyebrow: "About The School",
      heading: "A Place Where Children Grow",
      body: "AGM INTL SCHOOL is a school in Cooch Behar for children from Play Group to Standard II. Our classrooms are warm, our teachers are caring, and every day mixes learning with play.\n\nDemo text: replace this with your own description of the school.",
      mission:
        "To give every child a safe, joyful and well-structured start to learning, built on care, curiosity and good character.",
      vision:
        "To be a school families trust, where children grow into confident, kind and capable learners.",
      stats: [
        { value: "5", label: "Classes offered" },
        { value: "2+", label: "Starting age (years)" },
        { value: "7", label: "Campus facilities" },
      ],
    } satisfies SchoolOverviewData,
    fields: [
      { name: "eyebrow", label: "Small label", kind: "text" },
      { name: "heading", label: "Heading", kind: "text" },
      {
        name: "body",
        label: "Description",
        kind: "textarea",
        rows: 6,
        hint: "Leave a blank line between paragraphs.",
      },
      { name: "mission", label: "Mission", kind: "textarea", rows: 3 },
      { name: "vision", label: "Vision", kind: "textarea", rows: 3 },
      {
        name: "stats",
        label: "Highlights (numbers)",
        kind: "list",
        itemLabel: "highlight",
        max: 4,
        itemFields: [
          { name: "value", label: "Number", kind: "text", placeholder: "5" },
          { name: "label", label: "Label", kind: "text", placeholder: "Classes offered" },
        ],
        newItem: { value: "", label: "" },
      },
    ],
  },
  leadershipTeam: {
    label: "Leadership team",
    description: "The people who run the school. Loaded from the Staff screen (Leadership group).",
    schema: leadershipTeamSchema,
    defaults: {
      eyebrow: "Our Leadership",
      heading: "The People Behind Our School",
      intro: "Meet the team that guides AGM INTL SCHOOL every day.",
    } satisfies LeadershipTeamData,
    fields: [
      { name: "eyebrow", label: "Small label", kind: "text" },
      { name: "heading", label: "Heading", kind: "text" },
      { name: "intro", label: "Intro text", kind: "textarea", rows: 2 },
    ],
  },
  photoSlider: {
    label: "Photo slider",
    description:
      "A slideshow of school photos. Use it under a page title, or give it a heading and use it as a section, for example on the home page.",
    schema: photoSliderSchema,
    defaults: {
      eyebrow: "",
      heading: "",
      intro: "",
      photos: [],
      caption: "",
      autoplay: "on",
    } satisfies PhotoSliderData,
    fields: [
      {
        name: "heading",
        label: "Heading (optional)",
        kind: "text",
        hint: "Leave empty for a plain photo header under a page title. Add a heading to use the slider as a section.",
      },
      { name: "eyebrow", label: "Small label above the heading (optional)", kind: "text" },
      {
        name: "intro",
        label: "Intro text under the heading (optional)",
        kind: "textarea",
        rows: 2,
      },
      {
        name: "photos",
        label: "Photos",
        kind: "mediaList",
        max: MAX_SLIDER_PHOTOS,
        hint: `Up to ${MAX_SLIDER_PHOTOS} photos, shown in this order. Wide (landscape) photos work best. The section stays hidden until you add one.`,
      },
      { name: "caption", label: "Caption on the photos (optional)", kind: "text" },
      {
        name: "autoplay",
        label: "Slide automatically",
        kind: "select",
        options: [
          { value: "on", label: "Yes (visitors can pause it)" },
          { value: "off", label: "No (visitors use the arrows)" },
        ],
      },
    ],
  },
  courseDetails: {
    label: "Course details",
    description:
      "One detailed block per class: overview, learning outcomes and activities. Loaded from Classes.",
    schema: courseDetailsSchema,
    defaults: {
      eyebrow: "Academics",
      heading: "Courses by Class",
      intro: "A gentle, well-planned path from Play Group to Standard II.",
    } satisfies CourseDetailsData,
    fields: [
      { name: "eyebrow", label: "Small label", kind: "text" },
      { name: "heading", label: "Heading", kind: "text" },
      { name: "intro", label: "Intro text", kind: "textarea", rows: 2 },
    ],
  },
  feeStructure: {
    label: "Fee structure",
    description: "Collapsed bars, one per class, that open to show all fees. Loaded from Classes.",
    schema: feeStructureSchema,
    defaults: {
      eyebrow: "Fees",
      heading: "Fee Structure",
      intro: "Choose a class to see its full fee details.",
      note: "Demo fees. Fees may change each session, so please confirm the latest amounts with the school office.",
    } satisfies FeeStructureData,
    fields: [
      { name: "eyebrow", label: "Small label", kind: "text" },
      { name: "heading", label: "Heading", kind: "text" },
      { name: "intro", label: "Intro text", kind: "textarea", rows: 2 },
      { name: "note", label: "Note shown under the list", kind: "textarea", rows: 2 },
    ],
  },
  syllabusAccordion: {
    label: "Syllabus",
    description:
      "Collapsed bars, one per class, that open to show subjects and topics. Loaded from Classes.",
    schema: syllabusAccordionSchema,
    defaults: {
      eyebrow: "Syllabus",
      heading: "Syllabus by Class",
      intro: "Choose a class to see what your child will learn.",
      note: "",
    } satisfies SyllabusAccordionData,
    fields: [
      { name: "eyebrow", label: "Small label", kind: "text" },
      { name: "heading", label: "Heading", kind: "text" },
      { name: "intro", label: "Intro text", kind: "textarea", rows: 2 },
      { name: "note", label: "Note shown under the list (optional)", kind: "textarea", rows: 2 },
    ],
  },

  facilitiesDetail: {
    label: "Facilities (detailed)",
    description:
      "One detailed block with a photo for each visible Facility. Loaded from the Facilities screen.",
    schema: facilitiesDetailSchema,
    defaults: {
      eyebrow: "Campus",
      heading: "Our Facilities",
      intro: "Safe, bright and well-equipped spaces where children learn, play and grow.",
    } satisfies FacilitiesDetailData,
    fields: [
      { name: "eyebrow", label: "Small label", kind: "text" },
      { name: "heading", label: "Heading", kind: "text" },
      { name: "intro", label: "Intro text", kind: "textarea", rows: 2 },
    ],
  },

  admissionForm: {
    label: "Admission application form",
    description:
      "The Student, Guardian and Education form, plus a 'how admission works' panel. Use once on the Admissions page.",
    schema: admissionFormBlockSchema,
    defaults: {
      eyebrow: "Admissions",
      heading: "Apply for Admission",
      intro:
        "Fill in the form below and our admissions team will get in touch. It takes about 5 minutes.",
      stepsHeading: "How admission works",
      steps: [
        { title: "Submit the form", text: "Share the student and parent details online." },
        { title: "We call you", text: "Our team contacts you to answer questions." },
        { title: "Visit the school", text: "Meet the teachers and see the campus." },
        { title: "Complete admission", text: "Submit documents and confirm the seat." },
      ],
      successMessage:
        "Thank you! Our admissions team will contact you soon to arrange the next step.",
    } satisfies AdmissionFormBlockData,
    fields: [
      { name: "eyebrow", label: "Small label", kind: "text" },
      { name: "heading", label: "Heading", kind: "text" },
      { name: "intro", label: "Intro text", kind: "textarea", rows: 3 },
      { name: "stepsHeading", label: "Side panel title", kind: "text" },
      {
        name: "steps",
        label: "Admission steps",
        kind: "list",
        itemLabel: "step",
        max: 5,
        itemFields: [
          { name: "title", label: "Step title", kind: "text" },
          { name: "text", label: "Short text", kind: "text" },
        ],
        newItem: { title: "", text: "" },
      },
      {
        name: "successMessage",
        label: "Thank-you message after submitting",
        kind: "textarea",
        rows: 2,
      },
    ],
  },

  contactSection: {
    label: "Contact: map and message form",
    description:
      "A Google Map box on the left and a message form on the right. The map and address come from Site Settings.",
    schema: contactSectionSchema,
    defaults: {
      eyebrow: "Contact Us",
      heading: "We'd Love to Hear From You",
      intro: "Visit us, call us or send a message, and we will get back to you as soon as we can.",
      formTitle: "Send us a message",
      successMessage: "Thank you! We have received your message and will get back to you soon.",
    } satisfies ContactSectionData,
    fields: [
      { name: "eyebrow", label: "Small label", kind: "text" },
      { name: "heading", label: "Heading", kind: "text" },
      { name: "intro", label: "Intro text", kind: "textarea", rows: 2 },
      { name: "formTitle", label: "Form title", kind: "text" },
      {
        name: "successMessage",
        label: "Thank-you message after sending",
        kind: "textarea",
        rows: 2,
      },
    ],
  },

  galleryAlbums: {
    label: "Gallery albums",
    description: "A grid of your photo albums. Albums are managed on the Gallery screen.",
    schema: galleryAlbumsSchema,
    defaults: {
      eyebrow: "Gallery",
      heading: "Photo Gallery",
      intro: "Moments from our classrooms, playground and celebrations.",
    } satisfies GalleryAlbumsData,
    fields: [
      { name: "eyebrow", label: "Small label", kind: "text" },
      { name: "heading", label: "Heading", kind: "text" },
      { name: "intro", label: "Intro text", kind: "textarea", rows: 2 },
    ],
  },

  noticesList: {
    label: "Notices and news",
    description:
      "Cards for your latest published notices, pinned ones first. Notices are managed on the Notices screen.",
    schema: noticesListSchema,
    defaults: {
      eyebrow: "News",
      heading: "Notices and News",
      intro: "The latest updates from our school.",
      count: "12",
      ctaLabel: "",
      ctaHref: "",
    } satisfies NoticesListData,
    fields: [
      { name: "eyebrow", label: "Small label", kind: "text" },
      { name: "heading", label: "Heading", kind: "text" },
      { name: "intro", label: "Intro text", kind: "textarea", rows: 2 },
      {
        name: "count",
        label: "How many notices to show",
        kind: "select",
        options: [
          { value: "3", label: "3 (good for the home page)" },
          { value: "6", label: "6" },
          { value: "12", label: "12" },
          { value: "24", label: "24" },
        ],
      },
      { name: "ctaLabel", label: "Button text (leave empty for no button)", kind: "text" },
      { name: "ctaHref", label: "Button link", kind: "text", placeholder: "/notices" },
    ],
  },
  faqSection: {
    label: "FAQ section",
    description: "Question bars that open one at a time. FAQs are managed on the FAQs screen.",
    schema: faqSectionSchema,
    defaults: {
      eyebrow: "FAQs",
      heading: "Frequently Asked Questions",
      intro: "Quick answers to the questions parents ask us most.",
      category: "",
    } satisfies FaqSectionData,
    fields: [
      { name: "eyebrow", label: "Small label", kind: "text" },
      { name: "heading", label: "Heading", kind: "text" },
      { name: "intro", label: "Intro text", kind: "textarea", rows: 2 },
      {
        name: "category",
        label: "Show only this category (optional)",
        kind: "text",
        placeholder: "admissions",
        hint: "Leave empty to show every FAQ, grouped by category. Categories are set on the FAQs screen.",
      },
    ],
  },

  answerSection: {
    label: "Quick answer",
    description:
      "A question as the heading with a direct 40 to 60 word answer right under it. Search engines, voice assistants and AI tools quote these.",
    schema: answerSectionSchema,
    defaults: {
      question: "What is AGM INTL SCHOOL?",
      answer:
        "AGM INTL SCHOOL is a school in Cooch Behar, West Bengal, for children from Play Group (age 2+) to Standard II (age 6+). It offers a safe campus, caring teachers and a well-planned curriculum that mixes learning with play. Parents can apply online and visit the school before taking admission.",
      details: "",
      sourceLabel: "",
      sourceUrl: "",
    } satisfies AnswerSectionData,
    fields: [
      {
        name: "question",
        label: "Question (becomes the heading)",
        kind: "text",
        hint: "Write it the way a parent would ask it.",
      },
      {
        name: "answer",
        label: "Direct answer",
        kind: "textarea",
        rows: 4,
        wordMeter: { min: 40, max: 60 },
        hint: "Answer in the first sentence, then add the key facts. This exact text is what gets quoted.",
      },
      {
        name: "details",
        label: "More details (optional)",
        kind: "textarea",
        rows: 5,
        hint: "Blank line = new paragraph. Start lines with - for bullets.",
      },
      {
        name: "sourceLabel",
        label: "Source name (optional)",
        kind: "text",
        placeholder: "School prospectus 2027-28",
      },
      {
        name: "sourceUrl",
        label: "Source link (optional)",
        kind: "text",
        placeholder: "https://...",
      },
    ],
  },

  eventsList: {
    label: "Admission dates and events",
    description:
      "Upcoming dates with a calendar link and search-engine markup. Dates are managed on the Events and dates screen.",
    schema: eventsListSchema,
    defaults: {
      eyebrow: "Mark your calendar",
      heading: "Important Dates",
      intro: "Admission windows, open days and parent meetings at AGM INTL SCHOOL.",
      filter: "all",
      count: "6",
      ctaLabel: "",
      ctaHref: "",
    } satisfies EventsListData,
    fields: [
      { name: "eyebrow", label: "Small label", kind: "text" },
      { name: "heading", label: "Heading", kind: "text" },
      { name: "intro", label: "Intro text", kind: "textarea", rows: 2 },
      {
        name: "filter",
        label: "Which dates to show",
        kind: "select",
        options: [
          { value: "all", label: "All upcoming dates" },
          { value: "admission", label: "Admission dates only" },
          { value: "open_day", label: "Open days only" },
          { value: "event", label: "Events only" },
        ],
      },
      {
        name: "count",
        label: "How many to show",
        kind: "select",
        options: [
          { value: "3", label: "3" },
          { value: "6", label: "6" },
          { value: "12", label: "12" },
        ],
      },
      { name: "ctaLabel", label: "Button text (leave empty for no button)", kind: "text" },
      { name: "ctaHref", label: "Button link", kind: "text", placeholder: "/admissions" },
    ],
  },

  richText: {
    label: "Text section",
    description: "A heading with paragraphs and bullet points.",
    schema: richTextSchema,
    defaults: { heading: "", body: "", width: "narrow" } satisfies RichTextData,
    fields: [
      { name: "heading", label: "Heading", kind: "text" },
      {
        name: "body",
        label: "Text",
        kind: "textarea",
        rows: 8,
        hint: "Blank line = new paragraph. Start lines with - for bullets. Use ## for a sub-heading.",
      },
      {
        name: "width",
        label: "Width",
        kind: "select",
        options: [
          { value: "narrow", label: "Narrow (easier to read)" },
          { value: "wide", label: "Wide" },
        ],
      },
    ],
  },
  quickContactRow: {
    label: "Quick Contact row",
    description: "Email, Call and WhatsApp buttons in a row, using Site Settings.",
    schema: quickContactRowSchema,
    defaults: {
      heading: "Talk to us",
      intro: "Questions about admission? Reach us in one tap.",
    } satisfies QuickContactRowData,
    fields: [
      { name: "heading", label: "Heading", kind: "text" },
      { name: "intro", label: "Intro text", kind: "text" },
    ],
  },
} as const satisfies Record<string, BlockDefinition>;

export type BlockType = keyof typeof blockDefinitions;

export const BLOCK_TYPES = Object.keys(blockDefinitions) as BlockType[];

export function isBlockType(value: string): value is BlockType {
  return Object.hasOwn(blockDefinitions, value);
}
