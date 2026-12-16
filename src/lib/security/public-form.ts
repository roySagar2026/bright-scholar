import "server-only";
import { isBotSubmission } from "@/lib/admissions/bot-check";
import { rateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/request";
import { verifyHuman } from "./turnstile";

export type GuardResult =
  { status: "ok"; ip: string } | { status: "bot" } | { status: "blocked"; error: string };

interface GuardArgs {
  scope: string;
  phone: string;
  website: string;
  startedAt: number;
  turnstileToken: string;
  perIpPerHour: number;
  perPhonePerDay: number;
}

export async function guardPublicForm(args: GuardArgs): Promise<GuardResult> {
  if (isBotSubmission({ website: args.website, startedAt: args.startedAt }))
    return { status: "bot" };

  const ip = await getClientIp();
  const [ipLimit, phoneLimit] = await Promise.all([
    rateLimit(`${args.scope}:ip:${ip}`, args.perIpPerHour, 60 * 60),
    rateLimit(`${args.scope}:phone:${args.phone}`, args.perPhonePerDay, 24 * 60 * 60),
  ]);
  if (!ipLimit.allowed || !phoneLimit.allowed) {
    return {
      status: "blocked",
      error:
        "Too many messages from this device or number. Please try again later or call the school.",
    };
  }

  if (!(await verifyHuman(args.turnstileToken, ip))) {
    return {
      status: "blocked",
      error: "The security check failed. Please complete it again and resend.",
    };
  }

  return { status: "ok", ip };
}
