import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ChevronRight } from "lucide-react";
import {
  formatCurrencyValue,
  formatExchangeRate,
  getCurrency,
  parsePairSlug,
  POPULAR_PAIRS,
} from "@/lib/currencies";
import {
  convertCurrency,
  getCrossRate,
  getHistoryRates,
  getLatestRates,
} from "@/lib/fx-api";
import { PairConverterCard } from "@/components/PairConverterCard";
import { InteractiveChart } from "@/components/InteractiveChart";

export const revalidate = 300;
export const dynamicParams = true;

const TABLE_AMOUNTS = [1, 5, 10, 25, 50, 100, 500, 1000, 5000, 10000];

export async function generateStaticParams() {
  return POPULAR_PAIRS.map(({ from, to }) => ({
    pair: `${from.toLowerCase()}-to-${to.toLowerCase()}`,
  }));
}

interface PageProps {
  params: Promise<{ pair: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { pair } = await params;
  const parsed = parsePairSlug(pair);
  if (!parsed) {
    return { title: "Currency Pair Not Found" };
  }

  const fromInfo = getCurrency(parsed.from)!;
  const toInfo = getCurrency(parsed.to)!;
  const snapshot = await getLatestRates();
  const rate = getCrossRate(parsed.from, parsed.to, snapshot.rates);
  const formattedRate = formatExchangeRate(rate);

  const title = `1 ${parsed.from} 兑 ${parsed.to} = ${formattedRate} | ${fromInfo.zhName}换算${toInfo.zhName} (${parsed.from} to ${parsed.to})`;
  const description = `实时查询 ${fromInfo.zhName}(${parsed.from}) 兑换 ${toInfo.zhName}(${parsed.to}) 今日汇率：1 ${parsed.from} = ${formattedRate} ${parsed.to}。提供免费在线换算器、常用金额速查表与 7D/30D/90D/1Y 历史汇率走势图。`;

  return {
    title,
    description,
    alternates: {
      canonical: `/convert/${parsed.from.toLowerCase()}-to-${parsed.to.toLowerCase()}`,
    },
    openGraph: {
      title,
      description,
      type: "website",
    },
  };
}

export default async function ConvertPairPage({ params }: PageProps) {
  const { pair } = await params;
  const parsed = parsePairSlug(pair);
  if (!parsed) {
    notFound();
  }

  const { from, to } = parsed;
  const fromInfo = getCurrency(from)!;
  const toInfo = getCurrency(to)!;

  const [snapshot, history] = await Promise.all([
    getLatestRates(),
    getHistoryRates(from, to, "90D"),
  ]);

  const rate = getCrossRate(from, to, snapshot.rates);
  const inverseRate = getCrossRate(to, from, snapshot.rates);
  const formattedRate = formatExchangeRate(rate);
  const formattedInverse = formatExchangeRate(inverseRate);

  const relatedPairs = POPULAR_PAIRS.filter(
    (p) =>
      (p.from === from || p.to === to || p.from === to) &&
      !(p.from === from && p.to === to)
  ).slice(0, 8);

  const faqs = [
    {
      q: `今天 1 ${from}（${fromInfo.zhName}）能换多少 ${to}（${toInfo.zhName}）？`,
      a: `按照当前实时中间市场汇率，1 ${from} = ${formattedRate} ${to}；100 ${from} 约等于 ${formatCurrencyValue(convertCurrency(100, from, to, snapshot.rates))} ${to}。汇率随外汇市场实时波动。`,
    },
    {
      q: `1 ${to}（${toInfo.zhName}）等于多少 ${from}（${fromInfo.zhName}）？`,
      a: `反向换算汇率为 1 ${to} = ${formattedInverse} ${from}。您可以点击上方互换按钮快速切换 ${to} 到 ${from} 的实时换算。`,
    },
    {
      q: `FXConvert 的 ${from}/${to} 汇率数据多久更新一次？`,
      a: `FXConvert 实时同步全球外汇中间市场汇率（Mid-Market Rate），并支持查看近 7 天、30 天、90 天及 1 年的历史走势与区间高低点。实际银行购汇或跨境汇款汇率可能包含点差或手续费。`,
    },
  ];

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "FXConvert",
        item: "/",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: `${from} to ${to}`,
        item: `/convert/${from.toLowerCase()}-to-${to.toLowerCase()}`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex items-center gap-1.5 text-xs font-medium text-slate-500"
        >
          <Link href="/" className="hover:text-[#0057ff]">
            首页 Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-slate-300" />
          <Link href="/currencies" className="hover:text-[#0057ff]">
            全部货币 Currencies
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-slate-300" />
          <span className="font-semibold text-slate-900">
            {from} → {to}
          </span>
        </nav>

        {/* Hero Heading */}
        <div className="mb-7">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#eaf1ff] px-3 py-1 text-xs font-semibold text-[#0057ff]">
            <span>
              {fromInfo.flag} {from}
            </span>
            <span>→</span>
            <span>
              {toInfo.flag} {to}
            </span>
            <span>· 实时中间价汇率</span>
          </div>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
            {fromInfo.zhName} ({from}) 兑换 {toInfo.zhName} ({to})
          </h1>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            Convert {fromInfo.name} to {toInfo.name} · 当前汇率{" "}
            <strong className="font-mono text-slate-900 tabular-nums">
              1 {from} = {formattedRate} {to}
            </strong>
          </p>
        </div>

        {/* Pair Converter */}
        <PairConverterCard from={from} to={to} rates={snapshot.rates} />

        {/* Interactive Historical Chart */}
        <section className="mt-10">
          <div className="mb-4 flex items-end justify-between">
            <div>
              <h2 className="text-xl font-extrabold text-slate-950 sm:text-2xl">
                {from} / {to} 历史汇率走势图
              </h2>
              <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                Historical {fromInfo.name} to {toInfo.name} exchange rate chart
              </p>
            </div>
            <Link
              href={`/charts?from=${from}&to=${to}`}
              className="text-xs font-semibold text-[#0057ff] hover:underline"
            >
              大图模式 →
            </Link>
          </div>
          <InteractiveChart
            key={`${from}-${to}`}
            initialBase={from}
            initialTarget={to}
            initialData={history}
            allowPairChange={false}
          />
        </section>

        {/* Two-Way Quick Conversion Tables (High-Value SEO) */}
        <section className="mt-12">
          <h2 className="text-xl font-extrabold text-slate-950 sm:text-2xl">
            常用金额换算速查表 · Quick Conversion Tables
          </h2>
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            {/* From -> To Table */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
              <div className="border-b border-slate-100 bg-slate-50/80 px-5 py-3.5">
                <h3 className="text-sm font-bold text-slate-900">
                  {fromInfo.flag} {from} 换算 {toInfo.flag} {to}
                </h3>
              </div>
              <table className="w-full text-sm">
                <tbody className="divide-y divide-slate-100">
                  {TABLE_AMOUNTS.map((amt) => (
                    <tr key={amt} className="hover:bg-slate-50/70">
                      <td className="px-5 py-2.5 font-mono font-semibold text-slate-700 tabular-nums">
                        {amt.toLocaleString()} {from}
                      </td>
                      <td className="px-5 py-2.5 text-right font-mono font-bold text-slate-950 tabular-nums">
                        {formatCurrencyValue(
                          convertCurrency(amt, from, to, snapshot.rates)
                        )}{" "}
                        <span className="text-xs font-semibold text-slate-400">
                          {to}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* To -> From Table */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
              <div className="border-b border-slate-100 bg-slate-50/80 px-5 py-3.5">
                <h3 className="text-sm font-bold text-slate-900">
                  {toInfo.flag} {to} 换算 {fromInfo.flag} {from}
                </h3>
              </div>
              <table className="w-full text-sm">
                <tbody className="divide-y divide-slate-100">
                  {TABLE_AMOUNTS.map((amt) => (
                    <tr key={amt} className="hover:bg-slate-50/70">
                      <td className="px-5 py-2.5 font-mono font-semibold text-slate-700 tabular-nums">
                        {amt.toLocaleString()} {to}
                      </td>
                      <td className="px-5 py-2.5 text-right font-mono font-bold text-slate-950 tabular-nums">
                        {formatCurrencyValue(
                          convertCurrency(amt, to, from, snapshot.rates)
                        )}{" "}
                        <span className="text-xs font-semibold text-slate-400">
                          {from}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Related Currency Pairs */}
        {relatedPairs.length > 0 && (
          <section className="mt-12">
            <h2 className="text-xl font-extrabold text-slate-950">
              相关货币汇率换算 · Related Pairs
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {relatedPairs.map((p) => {
                const f = getCurrency(p.from);
                const tInfo = getCurrency(p.to);
                const r = getCrossRate(p.from, p.to, snapshot.rates);
                return (
                  <Link
                    key={`${p.from}-${p.to}`}
                    href={`/convert/${p.from.toLowerCase()}-to-${p.to.toLowerCase()}`}
                    className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 transition-all hover:border-[#0057ff]/50 hover:shadow-md"
                  >
                    <div className="flex items-center justify-between text-sm font-bold text-slate-900">
                      <span>
                        {f?.flag} {p.from} → {tInfo?.flag} {p.to}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-slate-300 group-hover:text-[#0057ff]" />
                    </div>
                    <div className="mt-2 font-mono text-sm font-bold text-[#0057ff] tabular-nums">
                      1 {p.from} = {formatExchangeRate(r)} {p.to}
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* FAQ Section */}
        <section className="mt-12 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
          <h2 className="text-xl font-extrabold text-slate-950">
            常见问题 · FAQ
          </h2>
          <div className="mt-5 divide-y divide-slate-100">
            {faqs.map((faq) => (
              <div key={faq.q} className="py-4 first:pt-0 last:pb-0">
                <h3 className="text-sm font-bold text-slate-900 sm:text-base">
                  {faq.q}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
