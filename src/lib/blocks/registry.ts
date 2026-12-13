import { z } from "zod";

export type FieldDef =
  | { name: string; label: string; kind: "text"; placeholder?: string; hint?: string }
  | { name: string; label: string; kind: "textarea"; rows?: number; hint?: string }
  | { name: string; label: string; kind: "select"; options: { value: string; label: string }[] };

export interface BlockDefinition {
  label: string;
  description: string;
  schema: z.ZodType;
  defaults: Record<string, unknown>;
  fields: readonly FieldDef[];
}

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

export const blockDefinitions = {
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
