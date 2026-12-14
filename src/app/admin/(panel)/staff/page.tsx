import { asc, desc } from "drizzle-orm";
import { getDb } from "@/db";
import { media, staff } from "@/db/schema";
import { requireUser } from "@/lib/auth/guards";
import { toMediaItem } from "@/lib/media/service";
import { StaffManager } from "./staff-manager";

export const metadata = { title: "Staff" };

export default async function StaffPage() {
  await requireUser();
  const db = getDb();

  const [people, mediaRows] = await Promise.all([
    db.select().from(staff).orderBy(asc(staff.position), asc(staff.createdAt)),
    db.select().from(media).orderBy(desc(media.createdAt)).limit(200),
  ]);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-headline font-bold">Staff</h1>
        <p className="text-muted-foreground">
          People shown on the website. Anyone in the Leadership group who is visible appears in the
          Leadership section of the About Us page, in this order.
        </p>
      </header>
      <StaffManager
        people={people.map((person) => ({
          id: person.id,
          name: person.name,
          roleTitle: person.roleTitle,
          bio: person.bio ?? "",
          photoId: person.photoId ?? "",
          group: person.group,
          isVisible: person.isVisible,
        }))}
        mediaItems={mediaRows.map(toMediaItem)}
      />
    </div>
  );
}
