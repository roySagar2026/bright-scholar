import { z } from "zod";
import { INQUIRY_STATUSES, INQUIRY_TYPES } from "./labels";

export const PAGE_SIZE = 20;

const filtersSchema = z.object({
  status: z.enum(INQUIRY_STATUSES).optional().catch(undefined),
  type: z.enum(INQUIRY_TYPES).optional().catch(undefined),
  q: z
    .string()
    .trim()
    .max(80)
    .transform((value) => value || undefined)
    .optional()
    .catch(undefined),
  page: z.coerce.number().int().min(1).max(10_000).catch(1),
});

export type InquiryFilters = z.infer<typeof filtersSchema>;

type RawParams = Record<string, string | string[] | undefined>;

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

export function parseFilters(params: RawParams): InquiryFilters {
  return filtersSchema.parse({
    status: first(params.status),
    type: first(params.type),
    q: first(params.q),
    page: first(params.page),
  });
}

export function filtersToQuery(
  filters: InquiryFilters,
  overrides: Partial<InquiryFilters> = {},
): string {
  const merged = { ...filters, ...overrides };
  const params = new URLSearchParams();
  if (merged.status) params.set("status", merged.status);
  if (merged.type) params.set("type", merged.type);
  if (merged.q) params.set("q", merged.q);
  if (merged.page > 1) params.set("page", String(merged.page));
  return params.toString();
}
