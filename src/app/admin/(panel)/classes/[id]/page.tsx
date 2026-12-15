import { asc, eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDb } from "@/db";
import { classFeeItems, classSyllabusSubjects, classes } from "@/db/schema";
import { requireUser } from "@/lib/auth/guards";
import { linesToText } from "@/lib/classes/lines";
import { mediaIdSchema } from "@/lib/validation/media";
import { ClassEditor } from "./class-editor";

export const metadata = { title: "Edit class" };

export default async function EditClassPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const parsedId = mediaIdSchema.safeParse((await params).id);
  if (!parsedId.success) notFound();

  const db = getDb();
  const [item] = await db.select().from(classes).where(eq(classes.id, parsedId.data)).limit(1);
  if (!item) notFound();

  const [fees, subjects] = await Promise.all([
    db
      .select()
      .from(classFeeItems)
      .where(eq(classFeeItems.classId, item.id))
      .orderBy(asc(classFeeItems.position)),
    db
      .select()
      .from(classSyllabusSubjects)
      .where(eq(classSyllabusSubjects.classId, item.id))
      .orderBy(asc(classSyllabusSubjects.position)),
  ]);

  return (
    <div className="space-y-6">
      <header>
        <Link
          href="/admin/classes"
          className="inline-flex min-h-11 items-center text-sm text-primary underline"
        >
          &larr; All classes
        </Link>
        <h1 className="font-display text-headline font-bold">{item.name}</h1>
        {!item.slug.startsWith("new-class-") && (
          <p className="text-sm text-muted-foreground">Page address anchor: #{item.slug}</p>
        )}
      </header>

      <ClassEditor
        classId={item.id}
        details={{
          name: item.name,
          ageLabel: item.ageLabel,
          shortDescription: item.shortDescription,
          overview: item.overview ?? "",
          outcomes: item.outcomes.map((value) => ({ value })),
          curricular: item.curricular.map((value) => ({ value })),
          isVisible: item.isVisible,
        }}
        fees={fees.map((fee) => ({
          category: fee.category,
          label: fee.label,
          amountInr: fee.amountInr,
          frequency: fee.frequency,
          isOptional: fee.isOptional,
          note: fee.note ?? "",
        }))}
        subjects={subjects.map((subject) => ({
          subject: subject.subject,
          summary: subject.summary ?? "",
          topics: linesToText(subject.topics),
        }))}
      />
    </div>
  );
}
