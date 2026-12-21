import { sql } from "drizzle-orm";
import {
  type AnyPgColumn,
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { timestamps } from "../helpers";
import { users } from "./auth";
import { floatingPosition, menuLocation, publishStatus } from "./enums";
import { media } from "./media";

export interface SocialLink {
  platform: string;
  url: string;
}

export interface TopBarItem {
  type: "address" | "phone" | "email" | "custom";
  label: string;
  href?: string;
}

export interface AiCrawlerPolicy {
  allowAiCrawlers: boolean;
  blockedBots: string[];
}

export const siteSettings = pgTable(
  "site_settings",
  {
    id: integer("id").primaryKey().default(1),
    schoolName: text("school_name").notNull().default("Bright Scholar"),
    tagline: text("tagline"),
    logoLightId: uuid("logo_light_id").references(() => media.id, { onDelete: "restrict" }),
    logoDarkId: uuid("logo_dark_id").references(() => media.id, { onDelete: "restrict" }),
    faviconId: uuid("favicon_id").references(() => media.id, { onDelete: "restrict" }),
    address: text("address"),
    addressLocality: text("address_locality"),
    addressRegion: text("address_region"),
    postalCode: text("postal_code"),
    googleBusinessUrl: text("google_business_url"),
    phones: jsonb("phones").$type<string[]>().notNull().default([]),
    emails: jsonb("emails").$type<string[]>().notNull().default([]),
    socialLinks: jsonb("social_links").$type<SocialLink[]>().notNull().default([]),
    topBarItems: jsonb("top_bar_items").$type<TopBarItem[]>().notNull().default([]),
    brandColors: jsonb("brand_colors").$type<Record<string, string>>().notNull().default({}),
    footerText: text("footer_text"),
    darkModeEnabled: boolean("dark_mode_enabled").notNull().default(false),
    mapEmbedUrl: text("map_embed_url"),
    foundedYear: integer("founded_year"),
    accreditation: text("accreditation"),

    qcCountryCode: text("qc_country_code").notNull().default("91"),
    qcCallNumber: text("qc_call_number").notNull().default("XXXXXXXXXX"),
    qcWhatsappNumber: text("qc_whatsapp_number").notNull().default("XXXXXXXXXX"),
    qcSchoolEmail: text("qc_school_email").notNull().default("info@example.com"),
    qcWhatsappMessage: text("qc_whatsapp_message")
      .notNull()
      .default("Hi, I am enquiring about admission."),
    qcEmailPrefill: boolean("qc_email_prefill").notNull().default(false),
    qcEmailSubject: text("qc_email_subject").notNull().default("Admission Enquiry"),
    qcEmailBody: text("qc_email_body").notNull().default("Hi, I am enquiring about admission."),
    qcShowEmail: boolean("qc_show_email").notNull().default(true),
    qcShowCall: boolean("qc_show_call").notNull().default(true),
    qcShowWhatsapp: boolean("qc_show_whatsapp").notNull().default(true),
    qcFloatingPosition: floatingPosition("qc_floating_position").notNull().default("right"),

    aiCrawlerPolicy: jsonb("ai_crawler_policy")
      .$type<AiCrawlerPolicy>()
      .notNull()
      .default({ allowAiCrawlers: true, blockedBots: [] }),
    ...timestamps,
  },
  (t) => [check("site_settings_singleton", sql`${t.id} = 1`)],
);

export const navItems = pgTable(
  "nav_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    menu: menuLocation("menu").notNull(),
    parentId: uuid("parent_id").references((): AnyPgColumn => navItems.id, {
      onDelete: "cascade",
    }),
    label: text("label").notNull(),
    href: text("href").notNull(),
    position: integer("position").notNull().default(0),
    isVisible: boolean("is_visible").notNull().default(true),
    opensInNewTab: boolean("opens_in_new_tab").notNull().default(false),
    ...timestamps,
  },
  (t) => [index("nav_items_menu_idx").on(t.menu, t.position)],
);

export interface PageBlock {
  id: string;
  type: string;
  visible: boolean;
  data: Record<string, unknown>;
}

export const pages = pgTable("pages", {
  id: uuid("id").primaryKey().defaultRandom(),
  key: text("key").notNull().unique(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  status: publishStatus("status").notNull().default("draft"),
  draftBlocks: jsonb("draft_blocks").$type<PageBlock[]>().notNull().default([]),
  publishedBlocks: jsonb("published_blocks").$type<PageBlock[]>().notNull().default([]),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  seoTitle: text("seo_title"),
  seoDescription: text("seo_description"),
  canonicalUrl: text("canonical_url"),
  ogImageId: uuid("og_image_id").references(() => media.id, { onDelete: "restrict" }),
  noindex: boolean("noindex").notNull().default(false),
  updatedBy: uuid("updated_by").references(() => users.id, { onDelete: "set null" }),
  ...timestamps,
});

export const redirects = pgTable("redirects", {
  id: uuid("id").primaryKey().defaultRandom(),
  fromPath: text("from_path").notNull().unique(),
  toPath: text("to_path").notNull(),
  statusCode: integer("status_code").notNull().default(301),
  isActive: boolean("is_active").notNull().default(true),
  ...timestamps,
});
