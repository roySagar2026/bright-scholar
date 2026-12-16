import "server-only";
import { createHmac } from "node:crypto";
import { env } from "@/lib/env";

export function hashIp(ip: string): string {
  return createHmac("sha256", env.IP_HASH_SALT).update(ip).digest("hex").slice(0, 32);
}
