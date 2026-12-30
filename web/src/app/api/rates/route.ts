import { NextResponse } from "next/server";
import { getLatestRates } from "@/lib/fx-api";

export async function GET() {
  const snapshot = await getLatestRates();
  return NextResponse.json(snapshot, {
    headers: {
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
