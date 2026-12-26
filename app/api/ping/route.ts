import { NextResponse } from "next/server";
import { refreshDemo } from "@/features/demo/refresh";
import { pingDatabase } from "@/utils/db-ping";

export const dynamic = "force-dynamic";

/** Vercel calls this once a day (vercel.json). It keeps the database awake and the demo fresh. */
export async function GET() {
  const result = await pingDatabase();
  if (!result.success) return NextResponse.json(result, { status: 503 });

  return NextResponse.json({ ...result, demo: await refreshDemo() });
}
