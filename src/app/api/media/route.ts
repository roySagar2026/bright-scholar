import { NextResponse } from "next/server";
import { writeAudit } from "@/lib/audit";
import { getCurrentUser } from "@/lib/auth/session";
import { InvalidImageError, MAX_UPLOAD_BYTES } from "@/lib/media/process-image";
import { createMedia, toMediaItem } from "@/lib/media/service";
import { rateLimit } from "@/lib/rate-limit";
import { assertSameOrigin } from "@/lib/request";
import { altTextSchema } from "@/lib/validation/media";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please sign in again." }, { status: 401 });

  const limit = await rateLimit(`upload:${user.id}`, 60, 10 * 60);
  if (!limit.allowed) {
    return NextResponse.json({ error: "Too many uploads. Please wait a moment." }, { status: 429 });
  }

  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (declaredLength > MAX_UPLOAD_BYTES + 100_000) {
    return NextResponse.json({ error: "The image is larger than 4 MB." }, { status: 413 });
  }

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!form || !(file instanceof File)) {
    return NextResponse.json({ error: "Choose an image to upload." }, { status: 400 });
  }
  if (file.size === 0 || file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json({ error: "The image must be under 4 MB." }, { status: 413 });
  }

  const alt = altTextSchema.safeParse(form.get("altText"));
  if (!alt.success) {
    return NextResponse.json(
      { error: alt.error.issues[0]?.message ?? "Add alt text." },
      { status: 400 },
    );
  }

  try {
    const row = await createMedia({
      data: Buffer.from(await file.arrayBuffer()),
      fileName: file.name,
      altText: alt.data,
      userId: user.id,
    });
    await writeAudit({
      userId: user.id,
      action: "media_upload",
      entity: "media",
      entityId: row.id,
      summary: `Uploaded ${row.fileName}`,
    });
    return NextResponse.json({ media: toMediaItem(row) }, { status: 201 });
  } catch (error) {
    if (error instanceof InvalidImageError) {
      return NextResponse.json({ error: error.message }, { status: 415 });
    }
    console.error("Media upload failed", error);
    return NextResponse.json({ error: "Upload failed. Please try again." }, { status: 500 });
  }
}
