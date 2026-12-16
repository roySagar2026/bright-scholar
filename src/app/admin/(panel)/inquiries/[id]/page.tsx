import { Mail, Phone } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { InquiryStatusBadge } from "@/components/admin/inquiry-status-badge";
import { Icon } from "@/components/icon";
import { WhatsAppIcon } from "@/components/quick-contact/whatsapp-icon";
import { Button } from "@/components/ui/button";
import { requireUser } from "@/lib/auth/guards";
import { buildMailtoLink, buildTelLink, buildWhatsAppLink } from "@/lib/contact-links";
import { formatDateOnly, formatIst } from "@/lib/format";
import { referenceFor, TYPE_LABELS } from "@/lib/inquiries/labels";
import { readAdmissionDetails } from "@/lib/inquiries/payload";
import { getInquiry } from "@/lib/inquiries/queries";
import {
  GENDER_LABELS,
  HEARD_FROM_LABELS,
  type HEARD_FROM,
  RELATIONSHIP_LABELS,
} from "@/lib/validation/admission";
import { mediaIdSchema } from "@/lib/validation/media";
import { InquiryEditor } from "./inquiry-editor";

export const metadata = { title: "Application" };

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-xl border bg-card p-4 shadow-soft sm:p-6">
      <h2 className="mb-4 font-display text-xl font-bold">{title}</h2>
      <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">{children}</dl>
    </section>
  );
}

function Item({ label, value, wide }: { label: string; value: string; wide?: boolean }) {
  return (
    <div className={wide ? "sm:col-span-2" : undefined}>
      <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        {label}
      </dt>
      <dd className="mt-0.5 break-words whitespace-pre-line">{value || "-"}</dd>
    </div>
  );
}

const labelFrom = (map: Record<string, string>, key: string) => (key ? (map[key] ?? key) : "");

export default async function InquiryPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const parsedId = mediaIdSchema.safeParse((await params).id);
  if (!parsedId.success) notFound();

  const row = await getInquiry(parsedId.data);
  if (!row) notFound();

  const details = readAdmissionDetails(row.payload);
  const phone = row.phone;
  const email = row.email ?? "";
  const heard = (details?.heardFrom ?? "") as (typeof HEARD_FROM)[number];

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <Link
          href="/admin/inquiries"
          className="inline-flex min-h-11 items-center text-sm text-primary underline"
        >
          &larr; All inquiries
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-display text-headline font-bold">
            {details?.studentName || row.name}
          </h1>
          <InquiryStatusBadge status={row.status} />
        </div>
        <p className="text-muted-foreground">
          {referenceFor(row.id)} · {TYPE_LABELS[row.type]} · Received {formatIst(row.createdAt)}
        </p>
      </header>

      <div className="flex flex-wrap gap-3">
        <Button asChild>
          <a href={buildTelLink("91", phone)}>
            <Icon icon={Phone} size="sm" /> Call {phone}
          </a>
        </Button>
        <Button asChild className="bg-whatsapp text-whatsapp-foreground hover:bg-whatsapp/90">
          <a href={buildWhatsAppLink("91", phone, "")} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon className="size-4" /> WhatsApp
          </a>
        </Button>
        {email && (
          <Button asChild variant="outline">
            <a href={buildMailtoLink(email, { prefill: false, subject: "", body: "" })}>
              <Icon icon={Mail} size="sm" /> Email
            </a>
          </Button>
        )}
      </div>

      {details ? (
        <>
          <Block title="Student">
            <Item label="Name" value={details.studentName} />
            <Item
              label="Date of birth"
              value={details.dateOfBirth ? formatDateOnly(details.dateOfBirth) : ""}
            />
            <Item label="Gender" value={labelFrom(GENDER_LABELS, details.gender)} />
          </Block>
          <Block title="Parent or guardian">
            <Item label="Name" value={details.guardianName} />
            <Item
              label="Relationship"
              value={labelFrom(RELATIONSHIP_LABELS, details.relationship)}
            />
            <Item label="Mobile" value={details.phone || phone} />
            <Item label="Email" value={details.email || email} />
            <Item label="Occupation" value={details.occupation} />
            <Item label="Address" value={details.address} wide />
          </Block>
          <Block title="Education">
            <Item
              label="Class applying for"
              value={details.classApplying || row.classApplying || ""}
            />
            <Item label="Session" value={details.session} />
            <Item label="Previous school" value={details.previousSchool} />
            <Item label="Last class attended" value={details.lastClass} />
            <Item label="Heard about us from" value={heard ? HEARD_FROM_LABELS[heard] : ""} />
            <Item label="Note from parent" value={row.message ?? ""} wide />
          </Block>
        </>
      ) : (
        <Block title="Message">
          <Item label="Name" value={row.name} />
          <Item label="Mobile" value={phone} />
          <Item label="Email" value={email} />
          <Item label="Message" value={row.message ?? ""} wide />
        </Block>
      )}

      <InquiryEditor
        id={row.id}
        status={row.status}
        notes={row.notes ?? ""}
        canDelete={user.role === "admin"}
      />
    </div>
  );
}
