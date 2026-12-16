import { Badge } from "@/components/ui/badge";
import { type InquiryStatusValue, STATUS_LABELS } from "@/lib/inquiries/labels";
import { cn } from "@/lib/utils";

const STYLES: Record<InquiryStatusValue, string> = {
  new: "bg-gold text-gold-foreground",
  in_progress: "bg-secondary text-secondary-foreground",
  contacted: "bg-teal text-teal-foreground",
  resolved: "border bg-transparent text-muted-foreground",
  spam: "bg-destructive/10 text-destructive",
};

export function InquiryStatusBadge({ status }: { status: InquiryStatusValue }) {
  return <Badge className={cn("hover:bg-inherit", STYLES[status])}>{STATUS_LABELS[status]}</Badge>;
}
