import { oneLine } from "./admission-text";

export function buildContactNotification(args: {
  name: string;
  phone: string;
  email: string;
  message: string;
  reference: string;
  schoolName: string;
  inboxUrl: string;
}) {
  const { name, phone, email, message, reference, schoolName, inboxUrl } = args;

  const subject = oneLine(`New message ${reference} from ${name}`);
  const text = [
    `A new message was sent through the ${schoolName} website contact form.`,
    "",
    `Reference: ${reference}`,
    `Name: ${name}`,
    `Mobile: ${phone}`,
    `Email: ${email || "-"}`,
    "",
    "MESSAGE",
    message,
    "",
    `Open the inbox: ${inboxUrl}`,
  ].join("\n");

  return { subject, text };
}

export function buildContactConfirmation(args: {
  name: string;
  message: string;
  reference: string;
  schoolName: string;
}) {
  const { name, message, reference, schoolName } = args;

  const subject = oneLine(`We received your message (${reference})`);
  const text = [
    `Dear ${oneLine(name)},`,
    "",
    `Thank you for contacting ${schoolName}. We have received your message and will get back to you soon.`,
    "",
    `Reference number: ${reference}`,
    "",
    "Your message:",
    message,
    "",
    "Warm regards,",
    schoolName,
  ].join("\n");

  return { subject, text };
}
