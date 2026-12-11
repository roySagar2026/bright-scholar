"use server";

import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { writeAudit } from "@/lib/audit";
import { verifyAgainstDummy, verifyPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";
import { clearRateLimit, rateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/request";
import { loginSchema } from "@/lib/validation/auth";

export type LoginResult = { ok: true } | { ok: false; error: string };

const WINDOW_SECONDS = 15 * 60;

export async function loginAction(input: unknown): Promise<LoginResult> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Enter a valid email and password." };

  const { email, password } = parsed.data;
  const ip = await getClientIp();
  const pairKey = `login:pair:${email}:${ip}`;

  const [ipLimit, pairLimit] = await Promise.all([
    rateLimit(`login:ip:${ip}`, 20, WINDOW_SECONDS),
    rateLimit(pairKey, 5, WINDOW_SECONDS),
  ]);
  if (!ipLimit.allowed || !pairLimit.allowed) {
    const seconds = Math.max(ipLimit.retryAfterSeconds, pairLimit.retryAfterSeconds);
    return {
      ok: false,
      error: `Too many attempts. Try again in ${Math.ceil(seconds / 60)} minute(s).`,
    };
  }

  const db = getDb();
  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);

  let valid = false;
  if (user?.isActive) {
    valid = await verifyPassword(password, user.passwordHash);
  } else {
    await verifyAgainstDummy(password);
  }

  if (!user || !valid) {
    await writeAudit({
      action: "login_failed",
      entity: "user",
      summary: `Failed login for ${email}`,
    });
    return { ok: false, error: "Invalid email or password." };
  }

  await clearRateLimit(pairKey);
  await createSession(user.id);
  await db.update(users).set({ lastLoginAt: new Date() }).where(eq(users.id, user.id));
  await writeAudit({ userId: user.id, action: "login", entity: "user", entityId: user.id });

  return { ok: true };
}
