import "server-only";
import { getDb } from "@/db";
import { auditLogs } from "@/db/schema";
import { getClientIp } from "@/lib/request";

interface AuditEntry {
  userId?: string | null;
  action: string;
  entity: string;
  entityId?: string | null;
  summary?: string;
  changes?: Record<string, unknown>;
}

export async function writeAudit(entry: AuditEntry): Promise<void> {
  try {
    await getDb()
      .insert(auditLogs)
      .values({ ...entry, ipAddress: await getClientIp() });
  } catch (error) {
    console.error("Failed to write audit log", error);
  }
}
