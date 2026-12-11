import "server-only";
import { redirect } from "next/navigation";
import { getCurrentUser, type Role, type SessionUser } from "./session";

export async function requireUser(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");
  return user;
}

export async function requireRole(role: Role): Promise<SessionUser> {
  const user = await requireUser();
  if (role === "admin" && user.role !== "admin") redirect("/admin?forbidden=1");
  return user;
}
