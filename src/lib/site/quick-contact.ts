import type { ContactConfig } from "@/lib/contact-links";

export interface QuickContactRow {
  qcCountryCode: string;
  qcCallNumber: string;
  qcWhatsappNumber: string;
  qcSchoolEmail: string;
  qcWhatsappMessage: string;
  qcEmailPrefill: boolean;
  qcEmailSubject: string;
  qcEmailBody: string;
  qcShowEmail: boolean;
  qcShowCall: boolean;
  qcShowWhatsapp: boolean;
  qcFloatingPosition: "left" | "right";
}

export interface QuickContactSettings {
  config: Partial<ContactConfig>;
  show: { email: boolean; call: boolean; whatsapp: boolean };
  position: "left" | "right";
}

const clean = (value: string): string | undefined => {
  const trimmed = value.trim();
  return trimmed === "" ? undefined : trimmed;
};

export function toQuickContactSettings(row: QuickContactRow): QuickContactSettings {
  const candidate: Partial<Record<keyof ContactConfig, string | boolean | undefined>> = {
    countryCode: clean(row.qcCountryCode),
    phoneNumber: clean(row.qcCallNumber),
    whatsappNumber: clean(row.qcWhatsappNumber),
    schoolEmail: clean(row.qcSchoolEmail),
    whatsappMessage: clean(row.qcWhatsappMessage),
    emailPrefill: row.qcEmailPrefill,
    emailSubject: clean(row.qcEmailSubject),
    emailBody: clean(row.qcEmailBody),
  };

  const config = Object.fromEntries(
    Object.entries(candidate).filter(([, value]) => value !== undefined),
  ) as Partial<ContactConfig>;

  return {
    config,
    show: { email: row.qcShowEmail, call: row.qcShowCall, whatsapp: row.qcShowWhatsapp },
    position: row.qcFloatingPosition,
  };
}
