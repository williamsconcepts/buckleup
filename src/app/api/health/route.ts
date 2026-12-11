import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json(
    {
      status: "ok",
      service: "buckle-up-academy",
      timestamp: new Date().toISOString(),
    },
    { status: 200 }
  );
}
