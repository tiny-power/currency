import { NextRequest, NextResponse } from "next/server";
import { getHistoryRates, type HistoryRange } from "@/lib/fx-api";

const VALID_RANGES = new Set<HistoryRange>(["7D", "30D", "90D", "1Y"]);

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const from = (searchParams.get("from") ?? "USD").toUpperCase();
  const to = (searchParams.get("to") ?? "CNY").toUpperCase();
  const rawRange = (searchParams.get("range") ?? "90D").toUpperCase() as HistoryRange;
  const range: HistoryRange = VALID_RANGES.has(rawRange) ? rawRange : "90D";

  const data = await getHistoryRates(from, to, range);
  if (!data) {
    return NextResponse.json(
      { error: "Unable to load historical exchange rates for this pair." },
      { status: 404 }
    );
  }

  return NextResponse.json(data, {
    headers: {
      "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=3600",
    },
  });
}
