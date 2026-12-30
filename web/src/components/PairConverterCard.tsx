"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeftRight, Check, Copy } from "lucide-react";
import {
  evaluateExpression,
  formatCurrencyValue,
  formatExchangeRate,
  getCurrency,
} from "@/lib/currencies";
import { convertCurrency, getCrossRate } from "@/lib/fx-api";
import { CurrencySelectorButton } from "./CurrencyPicker";
import { useLanguage } from "./LanguageProvider";

interface PairConverterCardProps {
  from: string;
  to: string;
  rates: Record<string, number>;
}

export function PairConverterCard({ from, to, rates }: PairConverterCardProps) {
  const router = useRouter();
  const { locale, t } = useLanguage();
  const [inputText, setInputText] = useState("100");
  const [amount, setAmount] = useState(100);
  const [copied, setCopied] = useState(false);

  const fromInfo = getCurrency(from);
  const toInfo = getCurrency(to);
  const rate = getCrossRate(from, to, rates);
  const inverseRate = getCrossRate(to, from, rates);
  const converted = convertCurrency(amount, from, to, rates);

  const handleAmountChange = (val: string) => {
    const sanitized = val.replace(/[^0-9.,+\-*/×÷%()\s]/g, "");
    setInputText(sanitized);
    if (!sanitized.trim()) {
      setAmount(0);
      return;
    }
    const evaluated = evaluateExpression(sanitized);
    if (evaluated !== null) {
      setAmount(evaluated);
    }
  };

  const navigatePair = (nextFrom: string, nextTo: string) => {
    if (nextFrom === nextTo) return;
    router.push(`/convert/${nextFrom.toLowerCase()}-to-${nextTo.toLowerCase()}`);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formatCurrencyValue(converted));
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  };

  return (
    <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xl shadow-slate-900/[0.04] sm:p-7">
      <div className="grid gap-4 md:grid-cols-[1.2fr_1fr_auto_1fr] md:items-end">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-500">
            {t.pairPage.amountLabel} ({from})
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-semibold text-slate-400">
              {fromInfo?.symbol ?? "$"}
            </span>
            <input
              type="text"
              inputMode="decimal"
              value={inputText}
              onChange={(e) => handleAmountChange(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-4 font-mono text-lg font-bold text-slate-900 tabular-nums outline-none transition-colors focus:border-[#0057ff] focus:bg-white focus:ring-2 focus:ring-[#0057ff]/15"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-500">
            {t.pairPage.fromLabel}
          </label>
          <CurrencySelectorButton
            code={from}
            excludeCode={to}
            onChange={(next) => navigatePair(next, to)}
            label={t.pairPage.fromLabel}
          />
        </div>

        <button
          type="button"
          onClick={() => navigatePair(to, from)}
          title={t.chart.swap}
          className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 transition-colors hover:border-[#0057ff] hover:bg-[#eaf1ff] hover:text-[#0057ff]"
        >
          <ArrowLeftRight className="h-4 w-4" />
        </button>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-500">
            {t.pairPage.toLabel}
          </label>
          <CurrencySelectorButton
            code={to}
            excludeCode={from}
            onChange={(next) => navigatePair(from, next)}
            label={t.pairPage.toLabel}
          />
        </div>
      </div>

      {/* Converted Result Display */}
      <div className="mt-6 flex flex-col justify-between gap-4 rounded-2xl bg-[#f6f9ff] p-5 ring-1 ring-[#0057ff]/15 sm:flex-row sm:items-center">
        <div>
          <div className="text-sm font-medium text-slate-500 tabular-nums">
            {formatCurrencyValue(amount)}{" "}
            {locale === "zh" ? fromInfo?.zhName : fromInfo?.name} ({from}) =
          </div>
          <div className="mt-1 flex flex-wrap items-baseline gap-2">
            <span className="font-mono text-3xl font-extrabold tracking-tight text-slate-950 tabular-nums sm:text-4xl">
              {formatCurrencyValue(converted)}
            </span>
            <span className="text-lg font-bold text-[#0057ff]">
              {to} · {locale === "zh" ? toInfo?.zhName : toInfo?.name}
            </span>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 tabular-nums">
            <span>
              1 {from} = {formatExchangeRate(rate)} {to}
            </span>
            <span>
              1 {to} = {formatExchangeRate(inverseRate)} {from}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-xs ring-1 ring-slate-200 transition-colors hover:bg-slate-50 hover:text-[#0057ff]"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 text-emerald-600" />
              <span>{t.board.copied}</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" />
              <span>{t.board.copy}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
