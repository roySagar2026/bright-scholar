export interface ContactConfig {
  countryCode: string;
  phoneNumber: string;
  whatsappNumber: string;
  schoolEmail: string;
  whatsappMessage: string;
  emailPrefill: boolean;
  emailSubject: string;
  emailBody: string;
}

export interface ContactLinks {
  tel: string;
  whatsapp: string;
  mailto: string;
}

export function normalizeCountryCode(value: string): string {
  return value.replace(/\D/g, "");
}

export function normalizeNumber(value: string): string {
  return value
    .replace(/[^0-9Xx]/g, "")
    .toUpperCase()
    .replace(/^0+/, "");
}

export function buildTelLink(countryCode: string, phoneNumber: string): string {
  return `tel:+${normalizeCountryCode(countryCode)}${normalizeNumber(phoneNumber)}`;
}

export function buildWhatsAppLink(
  countryCode: string,
  whatsappNumber: string,
  message: string,
): string {
  const base = `https://wa.me/${normalizeCountryCode(countryCode)}${normalizeNumber(whatsappNumber)}`;
  const text = message.trim();
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

export function buildMailtoLink(
  email: string,
  options: { prefill: boolean; subject: string; body: string },
): string {
  const base = `mailto:${email.trim()}`;
  if (!options.prefill) return base;
  return `${base}?subject=${encodeURIComponent(options.subject)}&body=${encodeURIComponent(options.body)}`;
}

export function buildContactLinks(config: ContactConfig): ContactLinks {
  return {
    tel: buildTelLink(config.countryCode, config.phoneNumber),
    whatsapp: buildWhatsAppLink(config.countryCode, config.whatsappNumber, config.whatsappMessage),
    mailto: buildMailtoLink(config.schoolEmail, {
      prefill: config.emailPrefill,
      subject: config.emailSubject,
      body: config.emailBody,
    }),
  };
}
