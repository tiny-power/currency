import { getHistoryRates, getLatestRates } from "@/lib/fx-api";
import { MultiCurrencyBoard } from "@/components/MultiCurrencyBoard";
import { InteractiveChart } from "@/components/InteractiveChart";
import {
  AppShowcaseSection,
  ChartSectionHeading,
  HeroHeader,
  PopularPairsSection,
} from "@/components/HomeClientSections";

export const revalidate = 300;

export default async function HomePage() {
  const [snapshot, initialHistory] = await Promise.all([
    getLatestRates(),
    getHistoryRates("USD", "CNY", "90D"),
  ]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "FXConvert",
    applicationCategory: "FinanceApplication",
    operatingSystem: "Web, iOS, Android",
    description:
      "Real-time multi-currency converter and historical exchange rate charts supporting 152+ world currencies.",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Hero + Multi-Currency Live Board */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#eef4ff] via-[#f6f8fc] to-[#f6f8fc] pb-12 pt-10 sm:pt-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-72 w-[720px] -translate-x-1/2 rounded-full bg-[#0057ff]/10 blur-3xl"
        />

        <div className="relative mx-auto max-w-5xl px-4 sm:px-6">
          <HeroHeader />
          <div className="mt-8">
            <MultiCurrencyBoard
              rates={snapshot.rates}
              timestamp={snapshot.timestamp}
              source={snapshot.source}
            />
          </div>
        </div>
      </section>

      {/* Popular SEO Currency Pairs Grid */}
      <PopularPairsSection rates={snapshot.rates} />

      {/* Interactive Historical Chart Preview */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <ChartSectionHeading />
        <InteractiveChart
          initialBase="USD"
          initialTarget="CNY"
          initialData={initialHistory}
          allowPairChange
          showExplorerLink
        />
      </section>

      {/* Mobile App Showcase */}
      <AppShowcaseSection rates={snapshot.rates} />
    </>
  );
}
