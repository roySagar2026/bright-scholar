import { writeAudit } from "@/lib/audit";
import { getCurrentUser } from "@/lib/auth/session";
import { CSV_HEADERS, inquiryToCsvRow, toCsv } from "@/lib/inquiries/csv";
import { parseFilters } from "@/lib/inquiries/filters";
import { listAllInquiries } from "@/lib/inquiries/queries";
import { rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (request.headers.get("sec-fetch-site") === "cross-site") {
    return new Response("Forbidden", { status: 403 });
  }

  const user = await getCurrentUser();
  if (!user) return new Response("Please sign in again.", { status: 401 });
  if (user.role !== "admin")
    return new Response("Only admins can export applications.", { status: 403 });

  const limit = await rateLimit(`export:${user.id}`, 10, 10 * 60);
  if (!limit.allowed)
    return new Response("Too many exports. Please wait a few minutes.", { status: 429 });

  const filters = parseFilters(Object.fromEntries(new URL(request.url).searchParams));
  const rows = await listAllInquiries(filters);
  const csv = toCsv([CSV_HEADERS, ...rows.map(inquiryToCsvRow)]);

  await writeAudit({
    userId: user.id,
    action: "inquiries_export",
    entity: "inquiry",
    summary: `Exported ${rows.length} applications to CSV`,
  });

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="applications-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
