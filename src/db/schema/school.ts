import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { timestamps } from "../helpers";
import { eventKind, feeCategory, feeFrequency, publishStatus, staffGroup } from "./enums";
import { media } from "./media";

const mediaRef = (name: string) => uuid(name).references(() => media.id, { onDelete: "restrict" });

export const classes = pgTable("classes", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  ageLabel: text("age_label").notNull(),
  shortDescription: text("short_description").notNull(),
  overview: text("overview"),
  outcomes: jsonb("outcomes").$type<string[]>().notNull().default([]),
  curricular: jsonb("curricular").$type<string[]>().notNull().default([]),
  imageId: mediaRef("image_id"),
  position: integer("position").notNull().default(0),
  isVisible: boolean("is_visible").notNull().default(true),
  ...timestamps,
});

export const classFeeItems = pgTable(
  "class_fee_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    classId: uuid("class_id")
      .notNull()
      .references(() => classes.id, { onDelete: "cascade" }),
    category: feeCategory("category").notNull(),
    label: text("label").notNull(),
    amountInr: integer("amount_inr").notNull(),
    frequency: feeFrequency("frequency").notNull(),
    isOptional: boolean("is_optional").notNull().default(false),
    note: text("note"),
    position: integer("position").notNull().default(0),
    ...timestamps,
  },
  (t) => [index("class_fee_items_class_idx").on(t.classId, t.position)],
);

export const classSyllabusSubjects = pgTable(
  "class_syllabus_subjects",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    classId: uuid("class_id")
      .notNull()
      .references(() => classes.id, { onDelete: "cascade" }),
    subject: text("subject").notNull(),
    summary: text("summary"),
    topics: jsonb("topics").$type<string[]>().notNull().default([]),
    position: integer("position").notNull().default(0),
    ...timestamps,
  },
  (t) => [index("class_syllabus_class_idx").on(t.classId, t.position)],
);

export const facilities = pgTable("facilities", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  summary: text("summary").notNull(),
  description: text("description"),
  /** Name of a lucide-react icon, e.g. "FlaskConical". */
  iconName: text("icon_name").notNull().default("School"),
  imageId: mediaRef("image_id"),
  position: integer("position").notNull().default(0),
  isVisible: boolean("is_visible").notNull().default(true),
  ...timestamps,
});

export const staff = pgTable("staff", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  roleTitle: text("role_title").notNull(),
  bio: text("bio"),
  photoId: mediaRef("photo_id"),
  group: staffGroup("group").notNull().default("leadership"),
  position: integer("position").notNull().default(0),
  isVisible: boolean("is_visible").notNull().default(true),
  ...timestamps,
});

export const testimonials = pgTable("testimonials", {
  id: uuid("id").primaryKey().defaultRandom(),
  authorName: text("author_name").notNull(),
  authorRelation: text("author_relation"),
  quote: text("quote").notNull(),
  rating: integer("rating"),
  photoId: mediaRef("photo_id"),
  isVerified: boolean("is_verified").notNull().default(false),
  position: integer("position").notNull().default(0),
  isVisible: boolean("is_visible").notNull().default(true),
  ...timestamps,
});

export const faqs = pgTable("faqs", {
  id: uuid("id").primaryKey().defaultRandom(),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  category: text("category").notNull().default("general"),
  position: integer("position").notNull().default(0),
  isVisible: boolean("is_visible").notNull().default(true),
  ...timestamps,
});

export const notices = pgTable("notices", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  excerpt: text("excerpt"),
  body: text("body").notNull(),
  imageId: mediaRef("image_id"),
  isPinned: boolean("is_pinned").notNull().default(false),
  status: publishStatus("status").notNull().default("draft"),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  ...timestamps,
});

export const galleryAlbums = pgTable("gallery_albums", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  description: text("description"),
  coverId: mediaRef("cover_id"),
  position: integer("position").notNull().default(0),
  isVisible: boolean("is_visible").notNull().default(true),
  ...timestamps,
});

export const galleryImages = pgTable(
  "gallery_images",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    albumId: uuid("album_id")
      .notNull()
      .references(() => galleryAlbums.id, { onDelete: "cascade" }),
    mediaId: uuid("media_id")
      .notNull()
      .references(() => media.id, { onDelete: "restrict" }),
    caption: text("caption"),
    position: integer("position").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("gallery_images_album_idx").on(t.albumId, t.position)],
);

export const events = pgTable(
  "events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    title: text("title").notNull(),
    kind: eventKind("kind").notNull().default("event"),
    description: text("description"),
    startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
    endsAt: timestamp("ends_at", { withTimezone: true }),
    isAllDay: boolean("is_all_day").notNull().default(false),
    venue: text("venue"),
    linkHref: text("link_href"),
    isCancelled: boolean("is_cancelled").notNull().default(false),
    isVisible: boolean("is_visible").notNull().default(true),
    ...timestamps,
  },
  (t) => [index("events_starts_at_idx").on(t.startsAt)],
);
