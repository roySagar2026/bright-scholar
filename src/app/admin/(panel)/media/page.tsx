import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import { media } from "@/db/schema";
import { requireUser } from "@/lib/auth/guards";
import { toMediaItem } from "@/lib/media/service";
import { MediaLibrary } from "./media-library";

export const metadata = { title: "Media library" };

export default async function MediaPage() {
  await requireUser();
  const rows = await getDb().select().from(media).orderBy(desc(media.createdAt)).limit(200);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-headline font-bold">Media library</h1>
        <p className="text-muted-foreground">
          Upload photos once, then pick them anywhere on the site. Alt text is required.
        </p>
      </header>
      <MediaLibrary initialItems={rows.map(toMediaItem)} />
    </div>
  );
}
