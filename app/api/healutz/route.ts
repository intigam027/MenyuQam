import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "menyuQam",
    timestamp: new Date().toISOString(),
  });
}

export const dynamic = "force-dynamic";
