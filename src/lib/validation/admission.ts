import { z } from "zod";
import { ageInYears, isRealDate } from "@/lib/forms/dates";
import { isValidIndianMobile } from "@/lib/forms/phone";

export const GENDERS = ["female", "male", "other"] as const;
export const RELATIONSHIPS = ["father", "mother", "guardian", "other"] as const;
export const HEARD_FROM = [
  "",
  "friends_family",
  "social_media",
  "search",
  "school_board",
  "other",
] as const;

export const GENDER_LABELS: Record<(typeof GENDERS)[number], string> = {
  female: "Female",
  male: "Male",
  other: "Other",
};
export const RELATIONSHIP_LABELS: Record<(typeof RELATIONSHIPS)[number], string> = {
  father: "Father",
  mother: "Mother",
  guardian: "Legal guardian",
  other: "Other",
};
export const HEARD_FROM_LABELS: Record<(typeof HEARD_FROM)[number], string> = {
  "": "Select (optional)",
  friends_family: "Friends or family",
  social_media: "Social media",
  search: "Google or other search",
  school_board: "Banner or signboard",
  other: "Other",
};

const required = (what: string, max: number) =>
  z.string().trim().min(1, `Enter ${what}`).max(max, `Keep this under ${max} characters`);

const optional = (max: number) => z.string().trim().max(max, `Keep this under ${max} characters`);

export const admissionFormSchema = z.object({
  studentName: required("the student's full name", 80),
  dateOfBirth: z
    .string()
    .min(1, "Enter the date of birth")
    .refine(isRealDate, "Enter a valid date of birth")
    .refine((value) => {
      if (!isRealDate(value)) return true;
      const age = ageInYears(value);
      return age >= 1 && age <= 12;
    }, "Please check the date of birth (we admit children aged 1 to 12)"),
  gender: z.enum(GENDERS, { error: "Choose an option" }),

  guardianName: required("the parent or guardian's name", 80),
  relationship: z.enum(RELATIONSHIPS, { error: "Choose an option" }),
  guardianPhone: z
    .string()
    .trim()
    .min(1, "Enter a mobile number")
    .refine(isValidIndianMobile, "Enter a valid 10-digit mobile number"),
  guardianEmail: z
    .string()
    .trim()
    .max(120, "Keep this under 120 characters")
    .refine(
      (value) => value === "" || z.email().safeParse(value).success,
      "Enter a valid email address",
    ),
  guardianOccupation: optional(80),
  address: required("the home address", 300),

  classApplying: required("the class applying for", 60),
  session: required("the academic session", 20),
  previousSchool: optional(120),
  lastClass: optional(60),
  heardFrom: z.enum(HEARD_FROM),
  notes: optional(500),

  consent: z.boolean().refine((value) => value === true, "Please confirm to continue"),
});

export type AdmissionFormInput = z.infer<typeof admissionFormSchema>;

export const admissionSubmissionSchema = admissionFormSchema.extend({
  website: z.string().max(200),
  startedAt: z.number(),
  turnstileToken: z.string().max(2048),
});
