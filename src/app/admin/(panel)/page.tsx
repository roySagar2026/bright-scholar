import { count, eq } from "drizzle-orm";
import Link from "next/link";
import { getDb } from "@/db";
import { classes, facilities, inquiries } from "@/db/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireUser } from "@/lib/auth/guards";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ forbidden?: string }>;
}) {
  const user = await requireUser();
  const { forbidden } = await searchParams;
  const db = getDb();

  const [[newInquiries], [classCount], [facilityCount]] = await Promise.all([
    db.select({ value: count() }).from(inquiries).where(eq(inquiries.status, "new")),
    db.select({ value: count() }).from(classes),
    db.select({ value: count() }).from(facilities),
  ]);

  const stats = [
    {
      label: "New inquiries",
      value: newInquiries?.value ?? 0,
      href: "/admin/inquiries?status=new",
    },
    { label: "Classes", value: classCount?.value ?? 0, href: "/admin/classes" },
    { label: "Facilities", value: facilityCount?.value ?? 0, href: "/admin/facilities" },
  ];

  return (
    <div className="space-y-8">
      <header>
        <h1 className="font-display text-headline font-bold">Welcome, {user.name}</h1>
        <p className="text-muted-foreground">Manage everything on the AGM INTL SCHOOL website.</p>
      </header>

      {forbidden && (
        <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          You don&apos;t have permission to open that page.
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href} className="group block">
            <Card className="h-full shadow-soft transition group-hover:shadow-lift">
              <CardHeader>
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.label}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="font-display text-4xl font-bold">{stat.value}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
