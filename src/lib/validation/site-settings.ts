import { z } from "zod";
import { SOCIAL_PLATFORMS } from "@/lib/site/social";

const hexColor = z
  .string()
  .trim()
  .regex(/^#[0-9a-f]{6}$/i, "Use a 6-digit hex color like #0f2f66");

const optionalHref = z
  .string()
  .trim()
  .max(300)
  .refine(
    (value) => value === "" || /^(https?:\/\/|\/|tel:|mailto:)/i.test(value),
    "Link must start with https://, /, tel: or mailto:",
  );

const phone = z
  .string()
  .trim()
  .regex(/^[+0-9Xx\s()-]{5,25}$/, "Enter a valid phone number");

const email = z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address"));

const mediaId = z.uuid().nullable();

export const siteSettingsSchema = z.object({
  schoolName: z.string().trim().min(2, "Enter the school name").max(80),
  tagline: z.string().trim().max(120),
  address: z.string().trim().max(300),
  footerText: z.string().trim().max(400),
  darkModeEnabled: z.boolean(),
  logoLightId: mediaId,
  logoDarkId: mediaId,
  faviconId: mediaId,
  phones: z.array(z.object({ value: phone })).max(5),
  emails: z.array(z.object({ value: email })).max(5),
  socialLinks: z
    .array(
      z.object({
        platform: z.enum(SOCIAL_PLATFORMS),
        url: z.httpUrl("Enter a full link starting with https://"),
      }),
    )
    .max(8),
  topBarItems: z
    .array(
      z.object({
        type: z.enum(["address", "phone", "email", "custom"]),
        label: z.string().trim().min(1, "Enter the text to show").max(100),
        href: optionalHref,
      }),
    )
    .max(6),
  brandColors: z.object({ primary: hexColor, accent: hexColor, trust: hexColor }),
});

export type SiteSettingsInput = z.infer<typeof siteSettingsSchema>;
