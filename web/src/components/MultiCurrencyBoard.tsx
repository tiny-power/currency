"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  ArrowUpDown,
  Calculator,
  Check,
  Copy,
  Delete,
  ExternalLink,
  Plus,
  RotateCcw,
  Trash2,
} from "lucide-react";
import {
  evaluateExpression,
  formatCurrencyValue,
  formatExchangeRate,
  getCurrency,
} from "@/lib/currencies";
import { convertCurrency, getCrossRate } from "@/lib/fx-api";
import { CurrencySelectModal } from "./CurrencyPicker";
import { useLanguage } from "./LanguageProvider";

const DEFAULT_CODES = ["USD", "CNY", "EUR", "JPY", "GBP", "HKD"];
const DEFAULT_CODES_SERIALIZED = JSON.stringify(DEFAULT_CODES);
const STORAGE_KEY = "fxconvert_board_currencies_v1";
const boardListeners = new Set<() => void>();

function subscribeBoard(callback: () => void) {
  boardListeners.add(callback);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    boardListeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function getBoardSnapshot(): string {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) return saved;
  } catch {
    // ignore
  }
  return DEFAULT_CODES_SERIALIZED;
}

function getBoardServerSnapshot(): string {
  return DEFAULT_CODES_SERIALIZED;
}

interface MultiCurrencyBoardProps {
  rates: Record<string, number>;
  timestamp: string;
  source: "live" | "fallback";
}

export function MultiCurrencyBoard({
  rates,
  timestamp,
  source,
}: MultiCurrencyBoardProps) {
  const { locale, t } = useLanguage();
  const serializedCodes = useSyncExternalStore(
    subscribeBoard,
    getBoardSnapshot,
    getBoardServerSnapshot
  );

  const codes = useMemo(() => {
    try {
      const parsed = JSON.parse(serializedCodes) as string[];
      if (Array.isArray(parsed) && parsed.length >= 2) {
        const valid = parsed.filter((c) => Boolean(getCurrency(c)));
        if (valid.length >= 2) return valid;
      }
    } catch {
      // ignore
    }
    return DEFAULT_CODES;
  }, [serializedCodes]);

  const [selectedActiveCode, setActiveCode] = useState<string>("USD");
  const activeCode = codes.includes(selectedActiveCode)
    ? selectedActiveCode
    : codes[0];
  const [inputText, setInputText] = useState<string>("100");
  const [baseAmount, setBaseAmount] = useState<number>(100);
  const [showKeypad, setShowKeypad] = useState<boolean>(false);
  const [addModalOpen, setAddModalOpen] = useState<boolean>(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const persistCodes = (next: string[]) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    boardListeners.forEach((cb) => cb());
  };

  const hasMathOperator = /[+\-*/×÷%()]/.test(inputText);

  const handleInputChange = (val: string) => {
    // Allow numbers, decimals, commas, and basic math operators
    const sanitized = val.replace(/[^0-9.,+\-*/×÷%()\s]/g, "");
    setInputText(sanitized);
    if (!sanitized.trim()) {
      setBaseAmount(0);
      return;
    }
    const evaluated = evaluateExpression(sanitized);
    if (evaluated !== null) {
      setBaseAmount(evaluated);
    }
  };

  const handleActivateCurrency = (code: string) => {
    if (code === activeCode) return;
    const converted = convertCurrency(baseAmount, activeCode, code, rates);
    setActiveCode(code);
    setBaseAmount(converted);
    const formatted =
      converted === 0
        ? "0"
        : Number.isInteger(converted)
          ? String(converted)
          : String(Number(converted.toFixed(4)));
    setInputText(formatted);
  };

  const handleKeypadPress = (key: string) => {
    if (key === "C") {
      setInputText("");
      setBaseAmount(0);
      return;
    }
    if (key === "BS") {
      const next = inputText.slice(0, -1);
      handleInputChange(next);
      return;
    }
    if (key === "=") {
      const val = evaluateExpression(inputText);
      if (val !== null) {
        setBaseAmount(val);
        setInputText(
          Number.isInteger(val) ? String(val) : String(Number(val.toFixed(4)))
        );
      }
      return;
    }
    handleInputChange(inputText + key);
  };

  const handleAddCurrency = (code: string) => {
    if (codes.includes(code)) return;
    persistCodes([...codes, code]);
  };

  const handleRemoveCurrency = (code: string) => {
    if (codes.length <= 2) return;
    const next = codes.filter((c) => c !== code);
    persistCodes(next);
    if (activeCode === code) {
      handleActivateCurrency(next[0]);
    }
  };

  const handleSwapTop = () => {
    if (codes.length < 2) return;
    const next = [codes[1], codes[0], ...codes.slice(2)];
    persistCodes(next);
    if (activeCode === codes[0]) {
      setActiveCode(codes[1]);
    } else if (activeCode === codes[1]) {
      setActiveCode(codes[0]);
    }
  };

  const handleReset = () => {
    persistCodes(DEFAULT_CODES);
    setActiveCode("USD");
    setInputText("100");
    setBaseAmount(100);
  };

  const handleCopy = async (code: string, value: number) => {
    const formatted = formatCurrencyValue(value);
    try {
      await navigator.clipboard.writeText(formatted);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(null), 1500);
    } catch {
      // ignore clipboard errors
    }
  };

  const formattedUpdated = useMemo(() => {
    try {
      const d = new Date(timestamp);
      return d.toLocaleTimeString(locale === "zh" ? "zh-CN" : "en-US", {
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "";
    }
  }, [timestamp, locale]);

  const keypadRows = [
    ["C", "BS", "%", "÷"],
    ["7", "8", "9", "×"],
    ["4", "5", "6", "-"],
    ["1", "2", "3", "+"],
    ["00", "0", ".", "="],
  ];

  return (
    <div className="rounded-3xl border border-slate-200/90 bg-white p-4 shadow-xl shadow-slate-900/[0.04] sm:p-6">
      {/* Toolbar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-slate-900 sm:text-lg">
              {t.board.title}
            </h2>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                source === "live"
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-amber-50 text-amber-700"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  source === "live" ? "bg-emerald-500" : "bg-amber-500"
                }`}
              />
              {source === "live"
                ? `${t.hero.liveUpdated} ${formattedUpdated}`
                : t.hero.fallbackNotice}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">{t.board.hint}</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleSwapTop}
            title={t.board.swapTop}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50"
          >
            <ArrowUpDown className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setShowKeypad((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
              showKeypad
                ? "border-[#0057ff] bg-[#eaf1ff] text-[#0057ff]"
                : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
            }`}
          >
            <Calculator className="h-3.5 w-3.5" />
            <span>{showKeypad ? t.board.hideCalculator : t.board.calculator}</span>
          </button>

          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0057ff] px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#0046d1]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{t.board.addCurrency}</span>
          </button>
        </div>
      </div>

      {/* Main Layout: Currency Rows + Optional Calculator Keypad */}
      <div
        className={`grid gap-4 ${
          showKeypad ? "lg:grid-cols-[1fr_280px]" : "grid-cols-1"
        }`}
      >
        <div className="space-y-2.5">
          {codes.map((code) => {
            const info = getCurrency(code);
            if (!info) return null;
            const isActive = code === activeCode;
            const converted = isActive
              ? baseAmount
              : convertCurrency(baseAmount, activeCode, code, rates);
            const unitRate = getCrossRate(activeCode, code, rates);
            const pairTarget =
              code === activeCode
                ? (codes.find((c) => c !== code) ?? "USD")
                : code;
            const pairHref = `/convert/${activeCode.toLowerCase()}-to-${pairTarget.toLowerCase()}`;

            return (
              <div
                key={code}
                onClick={() => handleActivateCurrency(code)}
                className={`group relative flex flex-col gap-2 rounded-2xl border p-3.5 transition-all cursor-pointer sm:flex-row sm:items-center sm:justify-between sm:px-4 sm:py-3.5 ${
                  isActive
                    ? "border-[#0057ff] bg-[#eaf1ff]/55 shadow-sm ring-2 ring-[#0057ff]/15"
                    : "border-slate-200/80 bg-slate-50/50 hover:border-slate-300 hover:bg-white"
                }`}
              >
                {/* Left: Currency Identity */}
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-2xl shadow-xs ring-1 ${
                      isActive
                        ? "bg-white ring-[#0057ff]/20"
                        : "bg-white ring-slate-200/80"
                    }`}
                  >
                    {info.flag}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-base font-bold text-slate-900">
                        {info.code}
                      </span>
                      <span className="rounded-md bg-white/80 px-1.5 py-0.5 text-[11px] font-semibold text-slate-500 ring-1 ring-slate-200/70">
                        {info.symbol}
                      </span>
                      {isActive && (
                        <span className="rounded-full bg-[#0057ff] px-2 py-0.5 text-[10px] font-semibold text-white">
                          BASE
                        </span>
                      )}
                    </div>
                    <p className="truncate text-xs text-slate-500 mt-0.5">
                      {locale === "zh" ? info.zhName : info.name}
                      {!isActive && (
                        <span className="ml-2 text-slate-400 tabular-nums">
                          · 1 {activeCode} = {formatExchangeRate(unitRate)}{" "}
                          {code}
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                {/* Right: Input or Value + Actions */}
                <div className="flex items-center justify-end gap-2 sm:gap-3">
                  {isActive ? (
                    <div className="flex flex-col items-end flex-1 sm:flex-initial">
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          inputMode="decimal"
                          value={inputText}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) => handleInputChange(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              handleKeypadPress("=");
                            }
                          }}
                          aria-label={`${info.code} amount`}
                          className="w-full min-w-[140px] max-w-[230px] rounded-xl border border-[#0057ff]/30 bg-white px-3 py-1.5 text-right font-mono text-2xl font-bold text-slate-900 tabular-nums outline-none focus:border-[#0057ff] focus:ring-2 focus:ring-[#0057ff]/20 sm:text-3xl"
                        />
                      </div>
                      {hasMathOperator && (
                        <span className="mt-1 text-xs font-semibold text-[#0057ff] tabular-nums">
                          = {formatCurrencyValue(baseAmount)} {info.code}
                        </span>
                      )}
                    </div>
                  ) : (
                    <div className="text-right">
                      <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums sm:text-3xl">
                        {formatCurrencyValue(converted)}
                      </div>
                    </div>
                  )}

                  {/* Quick Hover Actions */}
                  <div
                    className="flex items-center gap-1"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => handleCopy(code, converted)}
                      title={t.board.copy}
                      className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white hover:text-slate-700"
                    >
                      {copiedCode === code ? (
                        <Check className="h-4 w-4 text-emerald-600" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </button>

                    <Link
                      href={pairHref}
                      title={`${activeCode} → ${pairTarget}`}
                      className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white hover:text-[#0057ff]"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Link>

                    {codes.length > 2 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveCurrency(code)}
                        title={t.board.remove}
                        className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          <div className="flex items-center justify-between pt-1 text-xs text-slate-400">
            <div className="flex flex-wrap items-center gap-1.5">
              {[100, 500, 1000, 5000].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setInputText(String(preset));
                    setBaseAmount(preset);
                  }}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-mono text-xs font-medium text-slate-600 transition-colors hover:border-[#0057ff]/50 hover:text-[#0057ff]"
                >
                  {preset.toLocaleString()}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800"
            >
              <RotateCcw className="h-3 w-3" />
              <span>{t.board.resetDefault}</span>
            </button>
          </div>
        </div>

        {/* Built-in Calculator Keypad (mirrors Flutter FXConvert app) */}
        {showKeypad && (
          <div className="flex flex-col gap-3 self-start rounded-2xl border border-slate-200 bg-slate-50/80 p-3.5">
            <div className="mb-3 rounded-xl bg-white px-3 py-2 text-right ring-1 ring-slate-200/80">
              <div className="text-[11px] font-medium text-slate-400">
                {activeCode} · {t.board.expressionResult}
              </div>
              <div className="truncate font-mono text-lg font-bold text-slate-900 tabular-nums">
                {inputText || "0"}
              </div>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {keypadRows.flat().map((key) => {
                const isOp = ["÷", "×", "-", "+", "="].includes(key);
                const isAction = ["C", "BS", "%"].includes(key);
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleKeypadPress(key)}
                    className={`flex h-12 items-center justify-center rounded-xl text-base font-bold transition-transform active:scale-95 ${
                      isOp
                        ? "bg-[#0057ff] text-white hover:bg-[#0046d1]"
                        : isAction
                          ? "bg-slate-200/80 text-slate-800 hover:bg-slate-200"
                          : "bg-white text-slate-900 shadow-xs ring-1 ring-slate-200/70 hover:bg-slate-50"
                    }`}
                  >
                    {key === "BS" ? <Delete className="h-4 w-4" /> : key}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <CurrencySelectModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onSelect={handleAddCurrency}
        excludeCodes={codes}
        title={t.board.addCurrency}
      />
    </div>
  );
}
