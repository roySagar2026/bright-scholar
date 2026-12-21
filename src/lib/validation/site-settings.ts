import { z } from "zod";
import { SOCIAL_PLATFORMS } from "@/lib/site/social";
import { extractMapEmbedUrl } from "@/lib/site/map-url";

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

const countryCode = z
  .string()
  .trim()
  .transform((value) => value.replace(/^\+/, ""))
  .pipe(z.string().regex(/^\d{1,4}$/, "Enter the country code, for example 91"));

const tenDigitNumber = z
  .string()
  .trim()
  .transform((value) => value.replace(/[\s-]/g, "").toUpperCase())
  .pipe(
    z.string().regex(/^([0-9]{10}|X{10})$/, "Enter the 10-digit number without the country code"),
  );

export const quickContactSchema = z
  .object({
    countryCode,
    callNumber: tenDigitNumber,
    whatsappNumber: tenDigitNumber,
    schoolEmail: email,
    whatsappMessage: z.string().trim().max(500, "Keep the message under 500 characters"),
    emailPrefill: z.boolean(),
    emailSubject: z.string().trim().max(150),
    emailBody: z.string().trim().max(1000),
    showEmail: z.boolean(),
    showCall: z.boolean(),
    showWhatsapp: z.boolean(),
    floatingPosition: z.enum(["left", "right"]),
  })
  .superRefine((value, ctx) => {
    if (!value.emailPrefill) return;
    if (!value.emailSubject) {
      ctx.addIssue({
        code: "custom",
        path: ["emailSubject"],
        message: "Enter a subject or turn off pre-fill",
      });
    }
    if (!value.emailBody) {
      ctx.addIssue({
        code: "custom",
        path: ["emailBody"],
        message: "Enter a message or turn off pre-fill",
      });
    }
  });

const isHttpsUrl = (value: string) => {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
};

export const siteSettingsSchema = z.object({
  schoolName: z.string().trim().min(2, "Enter the school name").max(80),
  tagline: z.string().trim().max(120),
  address: z.string().trim().max(300),
  mapEmbedUrl: z
    .string()
    .trim()
    .max(3000, "That is too long")
    .refine(
      (value) => value === "" || extractMapEmbedUrl(value) !== null,
      "Paste the embed HTML or link from Google Maps (Share, then Embed a map)",
    ),
  addressLocality: z.string().trim().max(60, "Keep this under 60 characters"),
  addressRegion: z.string().trim().max(60, "Keep this under 60 characters"),
  postalCode: z
    .string()
    .trim()
    .refine((value) => value === "" || /^\d{6}$/.test(value), "A PIN code has 6 digits"),
  googleBusinessUrl: z
    .string()
    .trim()
    .max(300, "That link is too long")
    .refine(
      (value) => value === "" || isHttpsUrl(value),
      "Enter a full link starting with https://",
    ),
  foundedYear: z
    .string()
    .trim()
    .refine(
      (value) =>
        value === "" ||
        (/^\d{4}$/.test(value) &&
          Number(value) >= 1800 &&
          Number(value) <= new Date().getFullYear()),
      "Enter a 4-digit year",
    ),
  accreditation: z.string().trim().max(300, "Keep this under 300 characters"),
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
  quickContact: quickContactSchema,
});

export type SiteSettingsInput = z.infer<typeof siteSettingsSchema>;
