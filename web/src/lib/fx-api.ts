export interface RatesSnapshot {
  base: string;
  timestamp: string;
  rates: Record<string, number>;
  source: "live" | "fallback";
}

export interface HistoryPoint {
  date: string;
  rate: number;
}

export interface HistoryStats {
  open: number;
  close: number;
  high: number;
  low: number;
  average: number;
  change: number;
  changePct: number;
}

export interface HistoryResponse {
  base: string;
  target: string;
  from: string;
  to: string;
  points: HistoryPoint[];
  stats: HistoryStats;
}

export type HistoryRange = "7D" | "30D" | "90D" | "1Y";

const FALLBACK_RATES: Record<string, number> = {
  USD: 1,
  CNY: 7.24,
  EUR: 0.94,
  GBP: 0.79,
  JPY: 156.2,
  HKD: 7.78,
  AUD: 1.54,
  CAD: 1.42,
  SGD: 1.35,
  CHF: 0.89,
  KRW: 1435,
  TWD: 32.5,
  THB: 34.4,
  MYR: 4.46,
  INR: 85.1,
  IDR: 16150,
  PHP: 58.2,
  VND: 25400,
  MXN: 20.4,
  BRL: 6.1,
  AED: 3.6725,
  SAR: 3.75,
  RUB: 101.5,
  TRY: 35.2,
  ZAR: 18.6,
  PLN: 4.08,
  SEK: 10.95,
  NOK: 11.2,
  DKK: 7.01,
};

export async function getLatestRates(): Promise<RatesSnapshot> {
  try {
    const res = await fetch("https://fxapi.app/api/usd.json", {
      next: { revalidate: 300 },
      headers: { Accept: "application/json" },
    });

    if (!res.ok) {
      throw new Error(`FX API status ${res.status}`);
    }

    const data = (await res.json()) as {
      base?: string;
      timestamp?: string;
      rates?: Record<string, number>;
    };

    if (!data.rates || typeof data.rates !== "object") {
      throw new Error("Invalid FX API payload");
    }

    return {
      base: data.base ?? "USD",
      timestamp: data.timestamp ?? new Date().toISOString(),
      rates: { ...data.rates, USD: 1 },
      source: "live",
    };
  } catch {
    return {
      base: "USD",
      timestamp: new Date().toISOString(),
      rates: FALLBACK_RATES,
      source: "fallback",
    };
  }
}

export function convertCurrency(
  amount: number,
  from: string,
  to: string,
  rates: Record<string, number>
): number {
  const fromCode = from.toUpperCase();
  const toCode = to.toUpperCase();
  if (fromCode === toCode) return amount;
  const fromRate = rates[fromCode];
  const toRate = rates[toCode];
  if (!fromRate || !toRate) return 0;
  return (amount * toRate) / fromRate;
}

export function getCrossRate(
  from: string,
  to: string,
  rates: Record<string, number>
): number {
  return convertCurrency(1, from, to, rates);
}

function formatDateYMD(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getDateRangeWindow(range: HistoryRange): {
  from: string;
  to: string;
} {
  const to = new Date();
  const from = new Date(to);
  switch (range) {
    case "7D":
      from.setUTCDate(from.getUTCDate() - 7);
      break;
    case "30D":
      from.setUTCDate(from.getUTCDate() - 30);
      break;
    case "90D":
      from.setUTCDate(from.getUTCDate() - 90);
      break;
    case "1Y":
      from.setUTCFullYear(from.getUTCFullYear() - 1);
      break;
  }
  return { from: formatDateYMD(from), to: formatDateYMD(to) };
}

export async function getHistoryRates(
  baseCode: string,
  targetCode: string,
  range: HistoryRange = "90D"
): Promise<HistoryResponse | null> {
  const base = baseCode.toUpperCase();
  const target = targetCode.toUpperCase();
  if (!/^[A-Z]{3}$/.test(base) || !/^[A-Z]{3}$/.test(target) || base === target) {
    return null;
  }

  const { from, to } = getDateRangeWindow(range);

  try {
    const url = `https://fxapi.app/api/history/${base.toLowerCase()}/${target.toLowerCase()}.json?from=${from}&to=${to}`;
    const res = await fetch(url, {
      next: { revalidate: 1800 },
      headers: { Accept: "application/json" },
    });

    if (!res.ok) return null;

    const data = (await res.json()) as {
      rates?: Array<{ date: string; rate: number }>;
      stats?: {
        open: number;
        close: number;
        high: number;
        low: number;
        average: number;
        change: number;
        change_pct: number;
      };
    };

    const points = (data.rates ?? [])
      .filter((p) => typeof p.rate === "number" && Number.isFinite(p.rate))
      .sort((a, b) => a.date.localeCompare(b.date));

    if (points.length === 0) return null;

    const values = points.map((p) => p.rate);
    const open = data.stats?.open ?? values[0];
    const close = data.stats?.close ?? values[values.length - 1];
    const high = data.stats?.high ?? Math.max(...values);
    const low = data.stats?.low ?? Math.min(...values);
    const average =
      data.stats?.average ??
      values.reduce((acc, v) => acc + v, 0) / values.length;
    const change = data.stats?.change ?? close - open;
    const changePct =
      data.stats?.change_pct ?? (open !== 0 ? ((close - open) / open) * 100 : 0);

    return {
      base,
      target,
      from,
      to,
      points,
      stats: {
        open,
        close,
        high,
        low,
        average,
        change,
        changePct,
      },
    };
  } catch {
    return null;
  }
}
