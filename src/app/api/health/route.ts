import { NextResponse } from "next/server";
import { env } from "@/lib/env";

//export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json({ status: "ok", appEnv: env.APP_ENV });
}
