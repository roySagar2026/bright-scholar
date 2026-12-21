import { getLlmsFullText } from "@/lib/geo/queries";
import { textResponse } from "@/lib/geo/response";

export const dynamic = "force-dynamic";

export async function GET() {
  return textResponse(await getLlmsFullText());
}
