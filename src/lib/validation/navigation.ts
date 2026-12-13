import { z } from "zod";

const label = z.string().trim().min(1, "Enter a label").max(40, "Keep labels under 40 characters");

const href = z
  .string()
  .trim()
  .min(1, "Enter a link")
  .max(300)
  .refine(
    (value) => (value.startsWith("/") && !value.startsWith("//")) || /^https:\/\//i.test(value),
    "Link must start with / (a page on this site) or https://",
  );

const leaf = z.object({
  label,
  href,
  isVisible: z.boolean(),
  opensInNewTab: z.boolean(),
});

const node = leaf.extend({ children: z.array(leaf).max(8, "At most 8 sub-items") });

export const navigationSchema = z
  .object({
    menu: z.enum(["header", "footer"]),
    items: z.array(node).max(12, "At most 12 top-level items"),
  })
  .superRefine((value, ctx) => {
    if (value.menu !== "footer") return;
    value.items.forEach((item, index) => {
      if (item.children.length > 0) {
        ctx.addIssue({
          code: "custom",
          path: ["items", index, "children"],
          message: "The footer menu cannot have sub-items",
        });
      }
    });
  });

export type NavigationInput = z.infer<typeof navigationSchema>;
