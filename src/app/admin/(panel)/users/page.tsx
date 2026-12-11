import { asc } from "drizzle-orm";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { Badge } from "@/components/ui/badge";
import { requireRole } from "@/lib/auth/guards";

export const metadata = { title: "Users" };

export default async function UsersPage() {
  await requireRole("admin");

  const rows = await getDb()
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      isActive: users.isActive,
      lastLoginAt: users.lastLoginAt,
    })
    .from(users)
    .orderBy(asc(users.createdAt));

  return (
    <div className="space-y-6">
      <h1 className="font-display text-headline font-bold">Users</h1>
      <div className="overflow-x-auto rounded-xl border bg-background shadow-soft">
        <table className="w-full text-left text-sm">
          <thead className="border-b text-muted-foreground">
            <tr>
              <th className="p-3 font-medium">Name</th>
              <th className="p-3 font-medium">Email</th>
              <th className="p-3 font-medium">Role</th>
              <th className="p-3 font-medium">Last sign in</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-b last:border-0">
                <td className="p-3 font-medium">{row.name}</td>
                <td className="p-3">{row.email}</td>
                <td className="p-3">
                  <Badge variant="secondary" className="capitalize">
                    {row.role}
                  </Badge>
                </td>
                <td className="p-3 text-muted-foreground">
                  {row.lastLoginAt
                    ? row.lastLoginAt.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })
                    : "Never"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
