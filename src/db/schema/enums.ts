import { pgEnum } from "drizzle-orm/pg-core";

export const userRole = pgEnum("user_role", ["admin", "editor"]);
export const publishStatus = pgEnum("publish_status", ["draft", "published"]);
export const menuLocation = pgEnum("menu_location", ["header", "footer"]);
export const floatingPosition = pgEnum("floating_position", ["left", "right"]);
export const feeCategory = pgEnum("fee_category", [
  "admission",
  "tuition",
  "uniform",
  "lab",
  "transport",
  "activity",
  "other",
]);
export const feeFrequency = pgEnum("fee_frequency", ["one_time", "monthly", "quarterly", "annual"]);
export const staffGroup = pgEnum("staff_group", ["leadership", "teaching", "support"]);
export const inquiryType = pgEnum("inquiry_type", ["admission", "contact"]);
export const inquiryStatus = pgEnum("inquiry_status", [
  "new",
  "in_progress",
  "contacted",
  "resolved",
  "spam",
]);

export const eventKind = pgEnum("event_kind", ["admission", "open_day", "event"]);
