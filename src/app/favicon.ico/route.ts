import { getSiteSettings } from "@/lib/site/settings";

export const dynamic = "force-dynamic";

export async function GET() {
  const { favicon } = await getSiteSettings();

  if (!favicon) {
    return new Response(null, { status: 404, headers: { "Cache-Control": "public, max-age=300" } });
  }
  return new Response(null, {
    status: 302,
    headers: { Location: favicon.url, "Cache-Control": "public, max-age=300" },
  });
}
