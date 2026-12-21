import { getStorage } from "@/lib/storage";
import { isSafeKey } from "@/lib/storage/types";

export const runtime = "nodejs";

export async function GET(_request: Request, { params }: { params: Promise<{ key: string[] }> }) {
  const { key: parts } = await params;
  const key = parts.join("/");

  if (!key.startsWith("media/") || !isSafeKey(key)) {
    return new Response("Not found", { status: 404 });
  }

  const object = await getStorage().get(key);
  if (!object) return new Response("Not found", { status: 404 });

  return new Response(new Uint8Array(object.body), {
    headers: {
      "Content-Type": object.contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
