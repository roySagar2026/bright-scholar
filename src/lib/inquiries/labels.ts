export const INQUIRY_STATUSES = ["new", "in_progress", "contacted", "resolved", "spam"] as const;
export const INQUIRY_TYPES = ["admission", "contact"] as const;

export type InquiryStatusValue = (typeof INQUIRY_STATUSES)[number];
export type InquiryTypeValue = (typeof INQUIRY_TYPES)[number];

export const STATUS_LABELS: Record<InquiryStatusValue, string> = {
  new: "New",
  in_progress: "In progress",
  contacted: "Contacted",
  resolved: "Resolved",
  spam: "Spam",
};

export const TYPE_LABELS: Record<InquiryTypeValue, string> = {
  admission: "Admission",
  contact: "Contact",
};

export const referenceFor = (id: string): string =>
  `BS-${id.replace(/-/g, "").slice(0, 6).toUpperCase()}`;

export function parseReference(input: string): string | null {
  const match = /^(?:BS-?)?([0-9a-f]{6})$/i.exec(input.trim());
  return match?.[1] ? match[1].toLowerCase() : null;
}
