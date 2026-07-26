import { NextResponse } from "next/server";
import { pingDatabase } from "@/utils/db-ping";

export const dynamic = "force-dynamic";

export async function GET() {
  const result = await pingDatabase();
  const statusCode = result.success ? 200 : 503;

  return NextResponse.json(result, {
    status: statusCode,
    headers: {
      "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
    },
  });
}
