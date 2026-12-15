import { asc, count } from "drizzle-orm";
import { getDb } from "@/db";
import { classFeeItems, classSyllabusSubjects, classes } from "@/db/schema";
import { requireUser } from "@/lib/auth/guards";
import { ClassesManager } from "./classes-manager";

export const metadata = { title: "Classes and fees" };

export default async function ClassesPage() {
  await requireUser();
  const db = getDb();

  const [rows, feeCounts, subjectCounts] = await Promise.all([
    db.select().from(classes).orderBy(asc(classes.position), asc(classes.createdAt)),
    db
      .select({ classId: classFeeItems.classId, total: count() })
      .from(classFeeItems)
      .groupBy(classFeeItems.classId),
    db
      .select({ classId: classSyllabusSubjects.classId, total: count() })
      .from(classSyllabusSubjects)
      .groupBy(classSyllabusSubjects.classId),
  ]);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-headline font-bold">Classes and fees</h1>
        <p className="text-muted-foreground">
          Each class feeds the Course, Fee Structure and Syllabus pages and the class cards on the
          home page.
        </p>
      </header>
      <ClassesManager
        rows={rows.map((row) => ({
          id: row.id,
          name: row.name,
          ageLabel: row.ageLabel,
          isVisible: row.isVisible,
          feeCount: feeCounts.find((c) => c.classId === row.id)?.total ?? 0,
          subjectCount: subjectCounts.find((c) => c.classId === row.id)?.total ?? 0,
        }))}
      />
    </div>
  );
}
