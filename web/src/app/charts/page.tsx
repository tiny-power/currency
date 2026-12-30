import type { Metadata } from "next";
import Link from "next/link";
import { getCurrency } from "@/lib/currencies";
import { getHistoryRates } from "@/lib/fx-api";
import { InteractiveChart } from "@/components/InteractiveChart";

export const metadata: Metadata = {
  title: "历史汇率走势图 | Historical Exchange Rate Charts",
  description:
    "交互式查询 152+ 全球货币 7天、30天、90天与 1 年历史汇率趋势，包含区间最高、最低、均值与涨跌幅统计。",
};

const QUICK_CHART_PAIRS = [
  { from: "USD", to: "CNY" },
  { from: "EUR", to: "USD" },
  { from: "USD", to: "JPY" },
  { from: "GBP", to: "CNY" },
  { from: "EUR", to: "CNY" },
  { from: "AUD", to: "CNY" },
  { from: "USD", to: "HKD" },
  { from: "CNY", to: "JPY" },
];

interface ChartsPageProps {
  searchParams: Promise<{ from?: string; to?: string }>;
}

export default async function ChartsPage({ searchParams }: ChartsPageProps) {
  const sp = await searchParams;
  const rawFrom = (sp.from ?? "USD").toUpperCase();
  const rawTo = (sp.to ?? "CNY").toUpperCase();

  const from = getCurrency(rawFrom) ? rawFrom : "USD";
  const to = getCurrency(rawTo) && rawTo !== from ? rawTo : from === "CNY" ? "USD" : "CNY";

  const initialHistory = await getHistoryRates(from, to, "90D");

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-12">
      <div className="mb-7">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
          实时历史汇率走势图 · Exchange Rate Charts
        </h1>
        <p className="mt-2 text-sm text-slate-600 sm:text-base">
          选择任意两种全球货币，滑动曲线即可查看每日汇率、阶段高低点与涨跌幅。
        </p>
      </div>

      {/* Quick Presets */}
      <div className="mb-5 flex flex-wrap gap-2">
        {QUICK_CHART_PAIRS.map((p) => {
          const active = p.from === from && p.to === to;
          return (
            <Link
              key={`${p.from}-${p.to}`}
              href={`/charts?from=${p.from}&to=${p.to}`}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? "border-[#0057ff] bg-[#0057ff] text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:border-[#0057ff]/50 hover:text-[#0057ff]"
              }`}
            >
              <span>{getCurrency(p.from)?.flag}</span>
              <span>
                {p.from}/{p.to}
              </span>
            </Link>
          );
        })}
      </div>

      <InteractiveChart
        key={`${from}-${to}`}
        initialBase={from}
        initialTarget={to}
        initialData={initialHistory}
        allowPairChange
      />

      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 sm:flex sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            需要直接换算 {from} 与 {to}？
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            前往 {from} 兑 {to} 专属页面查看常用金额速查表与双向实时换算。
          </p>
        </div>
        <Link
          href={`/convert/${from.toLowerCase()}-to-${to.toLowerCase()}`}
          className="mt-3 inline-flex items-center rounded-xl bg-[#0057ff] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0046d1] sm:mt-0"
        >
          打开 {from} → {to} 换算页
        </Link>
      </div>
    </div>
  );
}
