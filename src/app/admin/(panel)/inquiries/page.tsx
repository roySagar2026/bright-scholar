import Link from "next/link";
import { InquiryStatusBadge } from "@/components/admin/inquiry-status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { requireUser } from "@/lib/auth/guards";
import { formatIst } from "@/lib/format";
import { filtersToQuery, PAGE_SIZE, parseFilters } from "@/lib/inquiries/filters";
import {
  INQUIRY_STATUSES,
  INQUIRY_TYPES,
  referenceFor,
  STATUS_LABELS,
  TYPE_LABELS,
} from "@/lib/inquiries/labels";
import { readAdmissionDetails } from "@/lib/inquiries/payload";
import { getStatusCounts, listInquiries } from "@/lib/inquiries/queries";
import { cn } from "@/lib/utils";

export const metadata = { title: "Inquiries" };

export default async function InquiriesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const filters = parseFilters(await searchParams);
  const [{ rows, total }, counts] = await Promise.all([
    listInquiries(filters),
    getStatusCounts(filters),
  ]);

  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const link = (overrides: Parameters<typeof filtersToQuery>[1]) => {
    const query = filtersToQuery(filters, overrides);
    return query ? `/admin/inquiries?${query}` : "/admin/inquiries";
  };
  const exportQuery = filtersToQuery(filters, { page: 1 });

  const tabs = [
    { status: undefined, label: "All", count: counts.all },
    ...INQUIRY_STATUSES.map((status) => ({
      status,
      label: STATUS_LABELS[status],
      count: counts.byStatus[status],
    })),
  ];

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-headline font-bold">Inquiries</h1>
          <p className="text-muted-foreground">
            Admission applications and messages sent from the website.
          </p>
        </div>
        {user.role === "admin" && (
          <Button asChild variant="outline">
            <a href={`/api/inquiries/export${exportQuery ? `?${exportQuery}` : ""}`}>Export CSV</a>
          </Button>
        )}
      </header>

      <nav aria-label="Filter by status" className="flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const active = filters.status === tab.status;
          return (
            <Link
              key={tab.label}
              href={link({ status: tab.status, page: 1 })}
              aria-current={active ? "page" : undefined}
              className={cn(
                "inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold",
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "bg-card hover:bg-accent",
              )}
            >
              {tab.label}
              <span
                className={cn("rounded-full px-2 text-xs", active ? "bg-white/20" : "bg-muted")}
              >
                {tab.count}
              </span>
            </Link>
          );
        })}
      </nav>

      <form
        method="get"
        action="/admin/inquiries"
        className="flex flex-wrap items-end gap-3 rounded-xl border bg-card p-4"
      >
        {filters.status && <input type="hidden" name="status" value={filters.status} />}
        <div className="min-w-56 flex-1 space-y-1.5">
          <label htmlFor="q" className="text-sm font-medium">
            Search
          </label>
          <Input
            id="q"
            name="q"
            defaultValue={filters.q ?? ""}
            placeholder="Name, phone, email, class or BS-3F9A1C"
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="type" className="text-sm font-medium">
            Type
          </label>
          <select
            id="type"
            name="type"
            defaultValue={filters.type ?? ""}
            className="min-h-11 rounded-md border border-input bg-background px-3 text-sm"
          >
            <option value="">All types</option>
            {INQUIRY_TYPES.map((type) => (
              <option key={type} value={type}>
                {TYPE_LABELS[type]}
              </option>
            ))}
          </select>
        </div>
        <Button type="submit">Search</Button>
        {(filters.q || filters.type) && (
          <Button asChild variant="ghost">
            <Link href={link({ q: undefined, type: undefined, page: 1 })}>Clear</Link>
          </Button>
        )}
      </form>

      {rows.length === 0 ? (
        <p className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">
          {filters.q || filters.status || filters.type
            ? "No applications match these filters."
            : "No applications yet. New ones from the website will appear here."}
        </p>
      ) : (
        <ul className="divide-y overflow-hidden rounded-xl border bg-card shadow-soft">
          {rows.map((row) => {
            const details = readAdmissionDetails(row.payload);
            return (
              <li key={row.id}>
                <Link
                  href={`/admin/inquiries/${row.id}`}
                  className="flex flex-wrap items-center gap-3 p-4 hover:bg-accent/60"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">
                      {details?.studentName || row.name}{" "}
                      <span className="text-sm font-normal text-muted-foreground">
                        {referenceFor(row.id)}
                      </span>
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {TYPE_LABELS[row.type]}
                      {row.classApplying ? ` · ${row.classApplying}` : ""}
                      {details?.studentName ? ` · Parent: ${row.name}` : ""} · {row.phone}
                    </p>
                  </div>
                  <InquiryStatusBadge status={row.status} />
                  <time
                    dateTime={row.createdAt.toISOString()}
                    className="text-sm text-muted-foreground"
                  >
                    {formatIst(row.createdAt)}
                  </time>
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      {pages > 1 && (
        <nav aria-label="Pages" className="flex items-center justify-between gap-3">
          <Button asChild variant="outline" disabled={filters.page <= 1}>
            <Link
              href={link({ page: filters.page - 1 })}
              aria-disabled={filters.page <= 1}
              tabIndex={filters.page <= 1 ? -1 : undefined}
            >
              Previous
            </Link>
          </Button>
          <p className="text-sm text-muted-foreground">
            Page {filters.page} of {pages} ({total} total)
          </p>
          <Button asChild variant="outline" disabled={filters.page >= pages}>
            <Link
              href={link({ page: filters.page + 1 })}
              aria-disabled={filters.page >= pages}
              tabIndex={filters.page >= pages ? -1 : undefined}
            >
              Next
            </Link>
          </Button>
        </nav>
      )}
    </div>
  );
}
