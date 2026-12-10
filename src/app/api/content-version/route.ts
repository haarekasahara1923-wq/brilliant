import { NextResponse } from "next/server";
import { getCachedContentVersion } from "@/lib/public-data";

export async function GET() {
  const version = await getCachedContentVersion();
  return NextResponse.json(
    { version },
    {
      headers: {
        "Cache-Control": "public, s-maxage=10, stale-while-revalidate=30",
      },
    }
  );
}
