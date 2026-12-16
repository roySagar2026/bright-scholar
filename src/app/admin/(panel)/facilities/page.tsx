import { asc, desc } from "drizzle-orm";
import { getDb } from "@/db";
import { facilities, media } from "@/db/schema";
import { requireUser } from "@/lib/auth/guards";
import { ICON_NAMES, type IconName } from "@/lib/blocks/icon-names";
import { toMediaItem } from "@/lib/media/service";
import { FacilitiesManager } from "./facilities-manager";

export const metadata = { title: "Facilities" };

const asIcon = (name: string): IconName =>
  (ICON_NAMES as readonly string[]).includes(name) ? (name as IconName) : "School";

export default async function FacilitiesAdminPage() {
  await requireUser();
  const db = getDb();

  const [rows, mediaRows] = await Promise.all([
    db.select().from(facilities).orderBy(asc(facilities.position), asc(facilities.createdAt)),
    db.select().from(media).orderBy(desc(media.createdAt)).limit(200),
  ]);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-headline font-bold">Facilities</h1>
        <p className="text-muted-foreground">
          These appear in the Facilities grid on the home page and in detail on the Facilities page,
          in this order.
        </p>
      </header>
      <FacilitiesManager
        items={rows.map((row) => ({
          id: row.id,
          name: row.name,
          summary: row.summary,
          description: row.description ?? "",
          iconName: asIcon(row.iconName),
          imageId: row.imageId ?? "",
          isVisible: row.isVisible,
        }))}
        mediaItems={mediaRows.map(toMediaItem)}
      />
    </div>
  );
}
