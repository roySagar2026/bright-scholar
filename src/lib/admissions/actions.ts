"use server";

import { randomBytes } from "node:crypto";
import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { classes, inquiries } from "@/db/schema";
import { writeAudit } from "@/lib/audit";
import { buildParentConfirmation, buildSchoolNotification } from "@/lib/email/admission-text";
import { sendMail } from "@/lib/email/mailer";
import { env } from "@/lib/env";
import { publicEnv } from "@/lib/env.public";
import { getSessionOptions } from "@/lib/forms/dates";
import { normalizePhone } from "@/lib/forms/phone";
import { rateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/request";
import { hashIp } from "@/lib/security/ip-hash";
import { verifyHuman } from "@/lib/security/turnstile";
import { getSiteSettings } from "@/lib/site/settings";
import { admissionSubmissionSchema } from "@/lib/validation/admission";
import { isBotSubmission } from "./bot-check";
import { referenceFor } from "@/lib/inquiries/labels";

export type AdmissionResult = { ok: true; reference: string } | { ok: false; error: string };

export async function submitAdmissionAction(input: unknown): Promise<AdmissionResult> {
  const parsed = admissionSubmissionSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Please check the form and try again.",
    };
  }
  const { website, startedAt, turnstileToken, ...data } = parsed.data;

  if (isBotSubmission({ website, startedAt })) {
    return { ok: true, reference: `BS-${randomBytes(3).toString("hex").toUpperCase()}` };
  }

  const phone = normalizePhone(data.guardianPhone);
  const ip = await getClientIp();

  const [ipLimit, phoneLimit] = await Promise.all([
    rateLimit(`admission:ip:${ip}`, 5, 60 * 60),
    rateLimit(`admission:phone:${phone}`, 3, 24 * 60 * 60),
  ]);
  if (!ipLimit.allowed || !phoneLimit.allowed) {
    return {
      ok: false,
      error:
        "Too many submissions from this device or number. Please try again later or call the school.",
    };
  }

  if (!(await verifyHuman(turnstileToken, ip))) {
    return {
      ok: false,
      error: "The security check failed. Please complete it again and resubmit.",
    };
  }

  const db = getDb();
  const visibleClasses = await db
    .select({ name: classes.name })
    .from(classes)
    .where(eq(classes.isVisible, true))
    .orderBy(asc(classes.position));
  if (!visibleClasses.some((item) => item.name === data.classApplying)) {
    return { ok: false, error: "Please choose a class from the list." };
  }
  if (!getSessionOptions().includes(data.session)) {
    return { ok: false, error: "Please choose a session from the list." };
  }

  let row: { id: string } | undefined;
  try {
    [row] = await db
      .insert(inquiries)
      .values({
        type: "admission",
        name: data.guardianName,
        email: data.guardianEmail || null,
        phone,
        classApplying: data.classApplying,
        message: data.notes || null,
        payload: {
          student: { name: data.studentName, dateOfBirth: data.dateOfBirth, gender: data.gender },
          guardian: {
            name: data.guardianName,
            relationship: data.relationship,
            phone,
            email: data.guardianEmail || null,
            occupation: data.guardianOccupation || null,
            address: data.address,
          },
          education: {
            classApplying: data.classApplying,
            session: data.session,
            previousSchool: data.previousSchool || null,
            lastClass: data.lastClass || null,
            heardFrom: data.heardFrom || null,
          },
          consent: true,
        },
        ipHash: hashIp(ip),
      })
      .returning({ id: inquiries.id });
  } catch (error) {
    console.error("Saving admission enquiry failed", error);
    return {
      ok: false,
      error: "We could not save your application. Please try again or call the school.",
    };
  }
  if (!row) return { ok: false, error: "We could not save your application. Please try again." };

  const reference = referenceFor(row.id);
  await writeAudit({
    action: "inquiry_received",
    entity: "inquiry",
    entityId: row.id,
    summary: `Admission enquiry ${reference}`,
  });

  // Emails never block or fail the application: it is already saved.
  const settings = await getSiteSettings();
  const notifyTo =
    env.ADMISSIONS_NOTIFY_EMAIL ??
    settings.emails[0] ??
    settings.quickContact?.config.schoolEmail ??
    null;

  if (notifyTo) {
    const message = buildSchoolNotification({
      data: { ...data, consent: true },
      phone,
      reference,
      schoolName: settings.schoolName,
      inboxUrl: `${publicEnv.NEXT_PUBLIC_SITE_URL}/admin/inquiries`,
    });
    await sendMail({ to: notifyTo, ...message, replyTo: data.guardianEmail || undefined });
  }
  if (data.guardianEmail) {
    const message = buildParentConfirmation({
      data: { ...data, consent: true },
      phone,
      reference,
      schoolName: settings.schoolName,
    });
    await sendMail({ to: data.guardianEmail, ...message });
  }

  return { ok: true, reference };
}
