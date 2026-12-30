"use client";

import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Calculator,
  Globe2,
  Layers,
  ShieldCheck,
  Smartphone,
  Sparkles,
  WifiOff,
} from "lucide-react";
import { formatExchangeRate, getCurrency } from "@/lib/currencies";
import { getCrossRate } from "@/lib/fx-api";
import { useLanguage } from "./LanguageProvider";

const FEATURED_PAIRS = [
  { from: "USD", to: "CNY" },
  { from: "EUR", to: "CNY" },
  { from: "USD", to: "JPY" },
  { from: "GBP", to: "CNY" },
  { from: "HKD", to: "CNY" },
  { from: "AUD", to: "CNY" },
  { from: "USD", to: "EUR" },
  { from: "CNY", to: "JPY" },
  { from: "SGD", to: "CNY" },
  { from: "USD", to: "KRW" },
  { from: "USD", to: "TWD" },
  { from: "CNY", to: "THB" },
];

export function HeroHeader() {
  const { t } = useLanguage();
  return (
    <div className="mx-auto max-w-3xl text-center">
      <div className="inline-flex items-center gap-2 rounded-full border border-[#0057ff]/20 bg-[#eaf1ff] px-3.5 py-1 text-xs font-semibold text-[#0057ff]">
        <Sparkles className="h-3.5 w-3.5" />
        <span>{t.hero.badge}</span>
      </div>
      <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-5xl">
        {t.hero.title}
      </h1>
      <p className="mt-3 text-base leading-relaxed text-slate-600 sm:text-lg">
        {t.hero.subtitle}
      </p>
    </div>
  );
}

export function PopularPairsSection({
  rates,
}: {
  rates: Record<string, number>;
}) {
  const { locale, t } = useLanguage();

  return (
    <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
            {t.popularPairs.title}
          </h2>
          <p className="mt-1.5 text-sm text-slate-500 sm:text-base">
            {t.popularPairs.subtitle}
          </p>
        </div>
        <Link
          href="/currencies"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0057ff] hover:underline"
        >
          <span>{t.popularPairs.viewAll}</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-7 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {FEATURED_PAIRS.map(({ from, to }) => {
          const fromInfo = getCurrency(from);
          const toInfo = getCurrency(to);
          const rate = getCrossRate(from, to, rates);
          return (
            <Link
              key={`${from}-${to}`}
              href={`/convert/${from.toLowerCase()}-to-${to.toLowerCase()}`}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-4 transition-all hover:-translate-y-0.5 hover:border-[#0057ff]/50 hover:shadow-lg hover:shadow-blue-950/[0.05]"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-base font-bold text-slate-900">
                  <span>{fromInfo?.flag}</span>
                  <span>{from}</span>
                  <span className="text-slate-300">→</span>
                  <span>{toInfo?.flag}</span>
                  <span>{to}</span>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-[#0057ff]" />
              </div>

              <div className="mt-3">
                <div className="font-mono text-xl font-extrabold text-slate-950 tabular-nums">
                  1 {from} = {formatExchangeRate(rate)}{" "}
                  <span className="text-sm font-semibold text-[#0057ff]">
                    {to}
                  </span>
                </div>
                <p className="mt-1 truncate text-xs text-slate-500">
                  {locale === "zh"
                    ? `${fromInfo?.zhName} 兑换 ${toInfo?.zhName}`
                    : `${fromInfo?.name} to ${toInfo?.name}`}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export function ChartSectionHeading() {
  const { t } = useLanguage();
  return (
    <div className="mb-6">
      <h2 className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
        {t.chart.title}
      </h2>
      <p className="mt-1.5 text-sm text-slate-500 sm:text-base">
        {t.chart.subtitle}
      </p>
    </div>
  );
}

export function AppShowcaseSection({
  rates,
}: {
  rates: Record<string, number>;
}) {
  const { t } = useLanguage();

  const features = [
    {
      icon: Layers,
      title: t.appSection.f1Title,
      desc: t.appSection.f1Desc,
    },
    {
      icon: Calculator,
      title: t.appSection.f2Title,
      desc: t.appSection.f2Desc,
    },
    {
      icon: WifiOff,
      title: t.appSection.f3Title,
      desc: t.appSection.f3Desc,
    },
    {
      icon: ShieldCheck,
      title: t.appSection.f4Title,
      desc: t.appSection.f4Desc,
    },
  ];

  const previewRows = ["USD", "CNY", "EUR", "JPY"].map((code) => ({
    info: getCurrency(code)!,
    val: formatExchangeRate(getCrossRate("USD", code, rates) * 100),
  }));

  return (
    <section
      id="download-app"
      className="mx-auto max-w-6xl px-4 py-14 sm:px-6"
    >
      <div className="overflow-hidden rounded-[2rem] bg-slate-950 px-6 py-10 text-white shadow-2xl sm:px-10 sm:py-14 lg:px-14">
        <div className="grid items-center gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold text-blue-300 ring-1 ring-white/10">
              <Smartphone className="h-3.5 w-3.5" />
              <span>{t.appSection.badge}</span>
            </div>

            <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
              {t.appSection.title}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
              {t.appSection.subtitle}
            </p>

            <div className="mt-7 grid gap-4 sm:grid-cols-2">
              {features.map((feat) => (
                <div
                  key={feat.title}
                  className="rounded-2xl bg-white/[0.05] p-4 ring-1 ring-white/10"
                >
                  <feat.icon className="h-5 w-5 text-[#4f8bff]" />
                  <h3 className="mt-2.5 text-sm font-bold text-white">
                    {feat.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">
                    {feat.desc}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/currencies"
                className="inline-flex items-center gap-2 rounded-xl bg-[#0057ff] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition-colors hover:bg-[#1969ff]"
              >
                <Globe2 className="h-4 w-4" />
                <span>{t.appSection.iosBtn}</span>
              </Link>
              <Link
                href="/charts"
                className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-5 py-3 text-sm font-semibold text-white ring-1 ring-white/15 transition-colors hover:bg-white/15"
              >
                <span>{t.appSection.androidBtn}</span>
              </Link>
            </div>
          </div>

          {/* Mobile App Visual Mockup */}
          <div className="mx-auto w-full max-w-[300px]">
            <div className="rounded-[2.4rem] border-[6px] border-slate-800 bg-[#eef2f8] p-3.5 text-slate-900 shadow-2xl">
              <div className="mx-auto mb-3 h-1.5 w-16 rounded-full bg-slate-300" />
              <div className="mb-3 flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <div className="relative h-6 w-6 overflow-hidden rounded-lg">
                    <Image
                      src="/icon.png"
                      alt="FXConvert App"
                      fill
                      className="object-cover"
                      sizes="24px"
                    />
                  </div>
                  <span className="text-xs font-bold text-slate-900">
                    FXConvert
                  </span>
                </div>
                <span className="rounded-full bg-[#0057ff]/10 px-2 py-0.5 text-[10px] font-bold text-[#0057ff]">
                  LIVE
                </span>
              </div>

              <div className="space-y-2">
                {previewRows.map((row, idx) => (
                  <div
                    key={row.info.code}
                    className={`flex items-center justify-between rounded-xl px-3 py-2.5 ${
                      idx === 0
                        ? "bg-[#dbe8ff] ring-1 ring-[#0057ff]/30"
                        : "bg-white"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-base">{row.info.flag}</span>
                      <div>
                        <div className="text-xs font-bold text-slate-900">
                          {row.info.code}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {row.info.symbol}
                        </div>
                      </div>
                    </div>
                    <div className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                      {idx === 0 ? "100.00" : row.val}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-3 grid grid-cols-4 gap-1.5">
                {["C", "%", "÷", "×", "7", "8", "9", "-", "4", "5", "6", "+"].map(
                  (k) => {
                    const isOp = ["÷", "×", "-", "+"].includes(k);
                    return (
                      <div
                        key={k}
                        className={`flex h-9 items-center justify-center rounded-full text-xs font-bold ${
                          isOp
                            ? "bg-[#0057ff] text-white"
                            : "bg-white text-slate-800"
                        }`}
                      >
                        {k}
                      </div>
                    );
                  }
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
