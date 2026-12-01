import { NextResponse } from "next/server";

// Asked by open tabs to learn whether a newer version has been deployed
export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json(
    { version: process.env.NEXT_PUBLIC_APP_VERSION },
    { headers: { "Cache-Control": "no-store" } },
  );
}
