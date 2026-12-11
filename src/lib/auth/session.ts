import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { and, eq, gt, lt } from "drizzle-orm";
import { cookies } from "next/headers";
import { cache } from "react";
import { getDb } from "@/db";
import { sessions, users } from "@/db/schema";
import { env } from "@/lib/env";
import { getClientIp, getUserAgent } from "@/lib/request";

export type Role = "admin" | "editor";

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: Role;
}

const SESSION_LIFETIME_MS = 7 * 24 * 60 * 60 * 1000;
const isLocal = env.APP_ENV === "local";
const COOKIE_NAME = isLocal ? "bs_session" : "__Host-bs_session";

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

function cookieOptions(expires: Date) {
  return {
    httpOnly: true,
    secure: !isLocal,
    sameSite: "lax" as const,
    path: "/",
    expires,
  };
}

export async function createSession(userId: string): Promise<void> {
  const db = getDb();
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_LIFETIME_MS);

  await db.delete(sessions).where(lt(sessions.expiresAt, new Date()));
  await db.insert(sessions).values({
    id: hashToken(token),
    userId,
    expiresAt,
    ipAddress: await getClientIp(),
    userAgent: (await getUserAgent())?.slice(0, 300) ?? null,
  });

  (await cookies()).set(COOKIE_NAME, token, cookieOptions(expiresAt));
}

export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token) return null;

  const [row] = await getDb()
    .select({
      id: users.id,
      email: users.email,
      name: users.name,
      role: users.role,
    })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(
      and(
        eq(sessions.id, hashToken(token)),
        gt(sessions.expiresAt, new Date()),
        eq(users.isActive, true),
      ),
    )
    .limit(1);

  return row ?? null;
});

export async function destroySession(): Promise<void> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (token) {
    await getDb()
      .delete(sessions)
      .where(eq(sessions.id, hashToken(token)));
  }
  store.set(COOKIE_NAME, "", { ...cookieOptions(new Date(0)), maxAge: 0 });
}
