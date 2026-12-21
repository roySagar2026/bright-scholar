import "server-only";
import { env } from "@/lib/env";

/** Plain-text response for llms.txt files. Test and staging sites tell crawlers not to index them. */
export function textResponse(body: string): Response {
  const headers: Record<string, string> = {
    "Content-Type": "text/plain; charset=utf-8",
    "Cache-Control": "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400",
  };
  if (env.APP_ENV !== "production") headers["X-Robots-Tag"] = "noindex, nofollow";
  return new Response(body, { headers });
}
