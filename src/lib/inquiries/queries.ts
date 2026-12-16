import "server-only";
import { and, count, desc, eq, ilike, or, type SQL, sql } from "drizzle-orm";
import { cache } from "react";
import { getDb } from "@/db";
import { inquiries } from "@/db/schema";
import { normalizePhone } from "@/lib/forms/phone";
import { type InquiryFilters, PAGE_SIZE } from "./filters";
import { INQUIRY_STATUSES, type InquiryStatusValue, parseReference } from "./labels";

const escapeLike = (value: string) => value.replace(/[\\%_]/g, "\\$&");

function buildWhere(filters: Omit<InquiryFilters, "page"> & { page?: number }): SQL | undefined {
  const parts: SQL[] = [];
  if (filters.status) parts.push(eq(inquiries.status, filters.status));
  if (filters.type) parts.push(eq(inquiries.type, filters.type));

  if (filters.q) {
    const like = `%${escapeLike(filters.q)}%`;
    const matches: SQL[] = [
      ilike(inquiries.name, like),
      ilike(inquiries.email, like),
      ilike(inquiries.phone, like),
      ilike(inquiries.classApplying, like),
      sql`${inquiries.payload}->'student'->>'name' ilike ${like}`,
    ];

    const digits = normalizePhone(filters.q);
    if (digits.length >= 4) matches.push(ilike(inquiries.phone, `%${digits}%`));

    const reference = parseReference(filters.q);
    if (reference)
      matches.push(sql`replace(${inquiries.id}::text, '-', '') ilike ${`${reference}%`}`);

    const search = or(...matches);
    if (search) parts.push(search);
  }

  return parts.length > 0 ? and(...parts) : undefined;
}

export async function listInquiries(filters: InquiryFilters) {
  const db = getDb();
  const where = buildWhere(filters);

  const [rows, [total]] = await Promise.all([
    db
      .select()
      .from(inquiries)
      .where(where)
      .orderBy(desc(inquiries.createdAt))
      .limit(PAGE_SIZE)
      .offset((filters.page - 1) * PAGE_SIZE),
    db.select({ value: count() }).from(inquiries).where(where),
  ]);

  return { rows, total: total?.value ?? 0 };
}

export async function getStatusCounts(filters: InquiryFilters) {
  const where = buildWhere({ ...filters, status: undefined });
  const rows = await getDb()
    .select({ status: inquiries.status, total: count() })
    .from(inquiries)
    .where(where)
    .groupBy(inquiries.status);

  const byStatus = Object.fromEntries(INQUIRY_STATUSES.map((status) => [status, 0])) as Record<
    InquiryStatusValue,
    number
  >;
  for (const row of rows) byStatus[row.status] = row.total;
  const all = Object.values(byStatus).reduce((sum, value) => sum + value, 0);
  return { all, byStatus };
}

export async function listAllInquiries(filters: InquiryFilters, cap = 5000) {
  return getDb()
    .select()
    .from(inquiries)
    .where(buildWhere(filters))
    .orderBy(desc(inquiries.createdAt))
    .limit(cap);
}

export async function getInquiry(id: string) {
  const [row] = await getDb().select().from(inquiries).where(eq(inquiries.id, id)).limit(1);
  return row ?? null;
}

export const countNewInquiries = cache(async (): Promise<number> => {
  try {
    const [row] = await getDb()
      .select({ value: count() })
      .from(inquiries)
      .where(eq(inquiries.status, "new"));
    return row?.value ?? 0;
  } catch (error) {
    console.error("Failed to count new inquiries", error);
    return 0;
  }
});
