import { db } from "@/config/db";
import { sql } from "drizzle-orm";

export interface PingResult {
  success: boolean;
  message: string;
  status: "healthy" | "unhealthy";
  database: "connected" | "disconnected";
  latencyMs: number;
  error?: string;
  timestamp: string;
}

export async function pingDatabase(): Promise<PingResult> {
  const startTime = Date.now();
  try {
    await db.execute(sql`SELECT 1`);
    const latencyMs = Date.now() - startTime;
    return {
      success: true,
      message: "Database is alive and responsive",
      status: "healthy",
      database: "connected",
      latencyMs,
      timestamp: new Date().toISOString(),
    };
  } catch (error: unknown) {
    const latencyMs = Date.now() - startTime;
    const errorMessage = error instanceof Error ? error.message : String(error);
    return {
      success: false,
      message: "Database ping failed",
      status: "unhealthy",
      database: "disconnected",
      latencyMs,
      error: errorMessage,
      timestamp: new Date().toISOString(),
    };
  }
}
