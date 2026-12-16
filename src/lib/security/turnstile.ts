import "server-only";
import { env } from "@/lib/env";
import { verifyTurnstileToken } from "./turnstile-core";

export async function verifyHuman(token: string, ip: string): Promise<boolean> {
  if (!env.TURNSTILE_SECRET_KEY) return env.APP_ENV === "local";
  return verifyTurnstileToken({ token, secret: env.TURNSTILE_SECRET_KEY, ip });
}
