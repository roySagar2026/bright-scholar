"use server";

import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { destroySession, getCurrentUser } from "@/lib/auth/session";

export async function logoutAction() {
  const user = await getCurrentUser();
  await destroySession();
  if (user) {
    await writeAudit({ userId: user.id, action: "logout", entity: "user", entityId: user.id });
  }
  redirect("/admin/login");
}
