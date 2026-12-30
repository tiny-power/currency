"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, LineChart, Search } from "lucide-react";
import {
  CURRENCIES,
  formatExchangeRate,
  getCurrency,
  type CurrencyRegion,
} from "@/lib/currencies";
import { getCrossRate } from "@/lib/fx-api";
import { CurrencySelectorButton } from "./CurrencyPicker";
import { useLanguage } from "./LanguageProvider";

interface CurrenciesDirectoryProps {
  rates: Record<string, number>;
}

type RegionFilter = "ALL" | "POPULAR" | Exclude<CurrencyRegion, "Popular">;

export function CurrenciesDirectory({ rates }: CurrenciesDirectoryProps) {
  const { locale, t } = useLanguage();
  const [base, setBase] = useState("USD");
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState<RegionFilter>("ALL");

  const regionTabs: Array<{ id: RegionFilter; label: string }> = [
    { id: "ALL", label: t.currenciesPage.allRegions },
    { id: "POPULAR", label: t.currenciesPage.regionPopular },
    { id: "Asia-Pacific", label: t.currenciesPage.regionApac },
    { id: "Americas", label: t.currenciesPage.regionAmericas },
    { id: "Europe", label: t.currenciesPage.regionEurope },
    { id: "Middle East & Africa", label: t.currenciesPage.regionMea },
  ];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CURRENCIES.filter((c) => {
      if (region === "POPULAR" && !c.popular) return false;
      if (region !== "ALL" && region !== "POPULAR" && c.region !== region) {
        return false;
      }
      if (!q) return true;
      return (
        c.code.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.zhName.toLowerCase().includes(q) ||
        c.symbol.toLowerCase().includes(q)
      );
    });
  }, [query, region]);

  const baseInfo = getCurrency(base);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
          {t.currenciesPage.title}
        </h1>
        <p className="mt-2 text-sm text-slate-600 sm:text-base">
          {t.currenciesPage.subtitle}
        </p>
      </div>

      {/* Controls Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="grid gap-3 md:grid-cols-[1fr_240px]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.currenciesPage.searchPlaceholder}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none focus:border-[#0057ff] focus:bg-white"
            />
          </div>

          <CurrencySelectorButton
            code={base}
            onChange={setBase}
            label={t.currenciesPage.baseCurrency}
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {regionTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setRegion(tab.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  region === tab.id
                    ? "bg-[#0057ff] text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <span className="text-xs font-medium text-slate-500">
            {t.currenciesPage.totalShowing} {filtered.length}{" "}
            {t.currenciesPage.unitCurrencies}
          </span>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3.5">{t.currenciesPage.code}</th>
                <th className="px-4 py-3.5">{t.currenciesPage.currency}</th>
                <th className="px-4 py-3.5 hidden sm:table-cell">
                  {t.currenciesPage.symbol}
                </th>
                <th className="px-4 py-3.5 text-right">
                  1 {baseInfo?.flag} {base} =
                </th>
                <th className="px-4 py-3.5 text-right">
                  {t.currenciesPage.action}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((currency) => {
                const rate = getCrossRate(base, currency.code, rates);
                const isSame = currency.code === base;
                const pairTarget = isSame
                  ? currency.code === "USD"
                    ? "CNY"
                    : "USD"
                  : currency.code;
                const pairFrom = isSame ? currency.code : base;

                return (
                  <tr
                    key={currency.code}
                    className="transition-colors hover:bg-slate-50/80"
                  >
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex items-center gap-2.5">
                        <span className="text-xl leading-none">
                          {currency.flag}
                        </span>
                        <span className="font-bold text-slate-900">
                          {currency.code}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-800">
                        {locale === "zh" ? currency.zhName : currency.name}
                      </div>
                      {locale === "zh" && currency.zhName !== currency.name && (
                        <div className="text-xs text-slate-400">
                          {currency.name}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-600">
                        {currency.symbol}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-bold text-slate-900 tabular-nums whitespace-nowrap">
                      {isSame
                        ? "1.0000"
                        : rate > 0
                          ? formatExchangeRate(rate)
                          : "—"}{" "}
                      <span className="text-xs font-semibold text-slate-400">
                        {currency.code}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          href={`/convert/${pairFrom.toLowerCase()}-to-${pairTarget.toLowerCase()}`}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#eaf1ff] px-2.5 py-1.5 text-xs font-semibold text-[#0057ff] transition-colors hover:bg-[#0057ff] hover:text-white"
                        >
                          <span>{t.currenciesPage.convertAction}</span>
                          <ArrowRight className="h-3 w-3" />
                        </Link>
                        <Link
                          href={`/charts?from=${pairFrom}&to=${pairTarget}`}
                          title={t.currenciesPage.chartAction}
                          className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-1.5 text-slate-500 transition-colors hover:border-[#0057ff] hover:text-[#0057ff]"
                        >
                          <LineChart className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
