import "server-only";
import nodemailer, { type Transporter } from "nodemailer";
import { env } from "@/lib/env";

let transporter: Transporter | undefined;

interface Message {
  to: string;
  subject: string;
  text: string;
  replyTo?: string;
}

export async function sendMail(message: Message): Promise<boolean> {
  if (!env.SMTP_HOST) {
    console.warn("SMTP_HOST is not set, so no email was sent.");
    return false;
  }

  transporter ??= nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465,
    auth:
      env.SMTP_USER && env.SMTP_PASSWORD
        ? { user: env.SMTP_USER, pass: env.SMTP_PASSWORD }
        : undefined,
  });

  try {
    await transporter.sendMail({ from: env.SMTP_FROM, ...message });
    return true;
  } catch (error) {
    console.error("Sending email failed", error);
    return false;
  }
}
