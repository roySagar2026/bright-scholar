import { formatIstSortable } from "@/lib/format";
import { GENDER_LABELS, HEARD_FROM_LABELS, RELATIONSHIP_LABELS } from "@/lib/validation/admission";
import { INQUIRY_STATUSES, referenceFor, STATUS_LABELS, TYPE_LABELS } from "./labels";
import { readAdmissionDetails } from "./payload";

export const CSV_HEADERS = [
  "Reference",
  "Received (IST)",
  "Type",
  "Status",
  "Student name",
  "Date of birth",
  "Gender",
  "Parent or guardian",
  "Relationship",
  "Mobile",
  "Email",
  "Occupation",
  "Address",
  "Class",
  "Session",
  "Previous school",
  "Last class attended",
  "Heard about us from",
  "Message or notes from parent",
  "Internal notes",
];

export function escapeCsvCell(value: string): string {
  let cell = value;
  if (/^[=+\-@\t\r]/.test(cell)) cell = `'${cell}`;
  if (/[",\r\n]/.test(cell)) cell = `"${cell.replace(/"/g, '""')}"`;
  return cell;
}

export function toCsv(rows: string[][]): string {
  return `\uFEFF${rows.map((row) => row.map(escapeCsvCell).join(",")).join("\r\n")}\r\n`;
}

export interface InquiryExportRow {
  id: string;
  createdAt: Date;
  type: "admission" | "contact";
  status: (typeof INQUIRY_STATUSES)[number];
  name: string;
  email: string | null;
  phone: string;
  classApplying: string | null;
  message: string | null;
  notes: string | null;
  payload: unknown;
}

const labelOf = (map: Record<string, string>, key: string) => map[key] ?? key;

export function inquiryToCsvRow(row: InquiryExportRow): string[] {
  const details = readAdmissionDetails(row.payload);

  return [
    referenceFor(row.id),
    formatIstSortable(row.createdAt),
    TYPE_LABELS[row.type],
    STATUS_LABELS[row.status],
    details?.studentName ?? "",
    details?.dateOfBirth ?? "",
    details ? labelOf(GENDER_LABELS, details.gender) : "",
    row.name,
    details ? labelOf(RELATIONSHIP_LABELS, details.relationship) : "",
    row.phone,
    row.email ?? "",
    details?.occupation ?? "",
    details?.address ?? "",
    row.classApplying ?? details?.classApplying ?? "",
    details?.session ?? "",
    details?.previousSchool ?? "",
    details?.lastClass ?? "",
    details?.heardFrom ? labelOf(HEARD_FROM_LABELS, details.heardFrom) : "",
    row.message ?? "",
    row.notes ?? "",
  ];
}
