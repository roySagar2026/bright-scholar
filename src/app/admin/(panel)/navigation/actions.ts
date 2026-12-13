"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "@/db";
import { navItems } from "@/db/schema";
import { writeAudit } from "@/lib/audit";
import { requireUser } from "@/lib/auth/guards";
import { navigationSchema } from "@/lib/validation/navigation";

export type SaveNavigationResult = { ok: true } | { ok: false; error: string };

export async function saveNavigationAction(input: unknown): Promise<SaveNavigationResult> {
  const user = await requireUser();

  const parsed = navigationSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Please check the menu." };
  }
  const { menu, items } = parsed.data;

  try {
    await getDb().transaction(async (tx) => {
      await tx.delete(navItems).where(eq(navItems.menu, menu));

      for (const [position, item] of items.entries()) {
        const [parent] = await tx
          .insert(navItems)
          .values({
            menu,
            label: item.label,
            href: item.href,
            position,
            isVisible: item.isVisible,
            opensInNewTab: item.opensInNewTab,
          })
          .returning({ id: navItems.id });

        if (parent && item.children.length > 0) {
          await tx.insert(navItems).values(
            item.children.map((child, childPosition) => ({
              menu,
              parentId: parent.id,
              label: child.label,
              href: child.href,
              position: childPosition,
              isVisible: child.isVisible,
              opensInNewTab: child.opensInNewTab,
            })),
          );
        }
      }
    });
  } catch (error) {
    console.error("Saving navigation failed", error);
    return { ok: false, error: "Could not save the menu. Please try again." };
  }

  const total = items.reduce((sum, item) => sum + 1 + item.children.length, 0);
  await writeAudit({
    userId: user.id,
    action: "navigation_update",
    entity: "nav_items",
    entityId: menu,
    summary: `Saved ${menu} menu (${total} items)`,
  });

  revalidatePath("/", "layout");
  return { ok: true };
}
