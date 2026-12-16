"use server";

import { randomBytes } from "node:crypto";
import { getDb } from "@/db";
import { inquiries } from "@/db/schema";
import { writeAudit } from "@/lib/audit";
import { buildContactConfirmation, buildContactNotification } from "@/lib/email/contact-text";
import { sendMail } from "@/lib/email/mailer";
import { env } from "@/lib/env";
import { publicEnv } from "@/lib/env.public";
import { normalizePhone } from "@/lib/forms/phone";
import { referenceFor } from "@/lib/inquiries/labels";
import { guardPublicForm } from "@/lib/security/public-form";
import { hashIp } from "@/lib/security/ip-hash";
import { getSiteSettings } from "@/lib/site/settings";
import { contactSubmissionSchema } from "@/lib/validation/contact";

export type ContactResult = { ok: true; reference: string } | { ok: false; error: string };

export async function submitContactAction(input: unknown): Promise<ContactResult> {
  const parsed = contactSubmissionSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Please check the form and try again.",
    };
  }
  const { website, startedAt, turnstileToken, ...data } = parsed.data;
  const phone = normalizePhone(data.phone);

  const guard = await guardPublicForm({
    scope: "contact",
    phone,
    website,
    startedAt,
    turnstileToken,
    perIpPerHour: 5,
    perPhonePerDay: 5,
  });
  if (guard.status === "bot") {
    return { ok: true, reference: `BS-${randomBytes(3).toString("hex").toUpperCase()}` };
  }
  if (guard.status === "blocked") return { ok: false, error: guard.error };

  let row: { id: string } | undefined;
  try {
    [row] = await getDb()
      .insert(inquiries)
      .values({
        type: "contact",
        name: data.name,
        email: data.email || null,
        phone,
        message: data.message,
        payload: {},
        ipHash: hashIp(guard.ip),
      })
      .returning({ id: inquiries.id });
  } catch (error) {
    console.error("Saving contact message failed", error);
    return {
      ok: false,
      error: "We could not send your message. Please try again or call the school.",
    };
  }
  if (!row) return { ok: false, error: "We could not send your message. Please try again." };

  const reference = referenceFor(row.id);
  await writeAudit({
    action: "inquiry_received",
    entity: "inquiry",
    entityId: row.id,
    summary: `Contact message ${reference}`,
  });

  // Emails never block or fail the message: it is already saved.
  const settings = await getSiteSettings();
  const notifyTo =
    env.ADMISSIONS_NOTIFY_EMAIL ??
    settings.emails[0] ??
    settings.quickContact?.config.schoolEmail ??
    null;

  if (notifyTo) {
    const message = buildContactNotification({
      name: data.name,
      phone,
      email: data.email,
      message: data.message,
      reference,
      schoolName: settings.schoolName,
      inboxUrl: `${publicEnv.NEXT_PUBLIC_SITE_URL}/admin/inquiries`,
    });
    await sendMail({ to: notifyTo, ...message, replyTo: data.email || undefined });
  }
  if (data.email) {
    const message = buildContactConfirmation({
      name: data.name,
      message: data.message,
      reference,
      schoolName: settings.schoolName,
    });
    await sendMail({ to: data.email, ...message });
  }

  return { ok: true, reference };
}
