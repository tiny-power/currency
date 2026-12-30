import type { Metadata } from "next";
import { getLatestRates } from "@/lib/fx-api";
import { CurrenciesDirectory } from "@/components/CurrenciesDirectory";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "全球 152 种货币实时汇率目录 | All 152 World Currencies",
  description:
    "查看并搜索全球 152 种货币的实时汇率、货币代码、货币符号，并一键跳转至对应货币对的换算页面与历史走势图。",
};

export default async function CurrenciesPage() {
  const snapshot = await getLatestRates();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
      <CurrenciesDirectory rates={snapshot.rates} />
    </div>
  );
}
