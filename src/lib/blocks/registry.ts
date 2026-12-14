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
  | (BaseField & { kind: "textarea"; rows?: number })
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

// ─── registry ─────────────────────────────────────────────────────────────────

export const blockDefinitions = {
  hero: {
    label: "Hero banner",
    description:
      "The big opening section with headline, two buttons and a photo. Use once, at the top.",
    schema: heroSchema,
    defaults: {
      eyebrow: "Welcome to Bright Scholar",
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
      heading: "Welcome to Bright Scholar",
      body: "Bright Scholar is committed to providing high-quality early education in Cooch Behar. Our goal is to create a nurturing environment where every child feels valued, encouraged and inspired to reach their full potential.",
      bullets: [
        { text: "Well-structured and modern curriculum" },
        { text: "Focus on academics, character and confidence" },
        { text: "Individual attention and personalised support" },
      ],
      ctaLabel: "Learn More",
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
      heading: "Life at Bright Scholar",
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
