"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";
import { CURRENCIES, getCurrency, type CurrencyInfo } from "@/lib/currencies";
import { useLanguage } from "./LanguageProvider";

interface CurrencySelectModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (code: string) => void;
  selectedCodes?: string[];
  excludeCodes?: string[];
  title?: string;
}

export function CurrencySelectModal({
  open,
  onClose,
  onSelect,
  selectedCodes = [],
  excludeCodes = [],
  title,
}: CurrencySelectModalProps) {
  const { locale, t } = useLanguage();
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleClose = () => {
    setQuery("");
    onClose();
  };

  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => inputRef.current?.focus(), 40);
      return () => clearTimeout(timer);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setQuery("");
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const excludeSet = useMemo(
    () => new Set(excludeCodes.map((c) => c.toUpperCase())),
    [excludeCodes]
  );
  const selectedSet = useMemo(
    () => new Set(selectedCodes.map((c) => c.toUpperCase())),
    [selectedCodes]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CURRENCIES.filter((c) => {
      if (excludeSet.has(c.code)) return false;
      if (!q) return true;
      return (
        c.code.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.zhName.toLowerCase().includes(q) ||
        c.symbol.toLowerCase().includes(q)
      );
    });
  }, [query, excludeSet]);

  const popularList = useMemo(
    () => CURRENCIES.filter((c) => c.popular && !excludeSet.has(c.code)),
    [excludeSet]
  );

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/45 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={handleClose}
    >
      <div
        className="flex max-h-[82vh] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl ring-1 ring-slate-200 sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h3 className="text-base font-bold text-slate-900">
            {title ?? t.board.addCurrency}
          </h3>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="border-b border-slate-100 px-4 py-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.board.searchPlaceholder}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-4 text-sm text-slate-900 outline-none transition-colors focus:border-[#0057ff] focus:bg-white"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3">
          {!query && popularList.length > 0 && (
            <div className="mb-4">
              <p className="mb-2 px-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
                {t.board.popular}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {popularList.map((c) => {
                  const isSelected = selectedSet.has(c.code);
                  return (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => {
                        onSelect(c.code);
                        handleClose();
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                        isSelected
                          ? "border-[#0057ff] bg-[#eaf1ff] text-[#0057ff]"
                          : "border-slate-200 bg-white text-slate-700 hover:border-[#0057ff]/50 hover:bg-slate-50"
                      }`}
                    >
                      <span>{c.flag}</span>
                      <span>{c.code}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <p className="mb-1.5 px-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
            {t.board.allCurrencies} ({filtered.length})
          </p>

          {filtered.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-400">
              {t.board.noResults}
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filtered.map((currency: CurrencyInfo) => {
                const isSelected = selectedSet.has(currency.code);
                return (
                  <button
                    key={currency.code}
                    type="button"
                    onClick={() => {
                      onSelect(currency.code);
                      handleClose();
                    }}
                    className="flex w-full items-center justify-between rounded-xl px-2.5 py-2.5 text-left transition-colors hover:bg-slate-50"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-lg">
                        {currency.flag}
                      </span>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-slate-900">
                            {currency.code}
                          </span>
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-500">
                            {currency.symbol}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">
                          {locale === "zh"
                            ? `${currency.zhName}${currency.zhName !== currency.name ? ` · ${currency.name}` : ""}`
                            : currency.name}
                        </p>
                      </div>
                    </div>
                    {isSelected && (
                      <Check className="h-4 w-4 text-[#0057ff]" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface CurrencySelectorButtonProps {
  code: string;
  onChange: (code: string) => void;
  excludeCode?: string;
  label?: string;
  compact?: boolean;
}

export function CurrencySelectorButton({
  code,
  onChange,
  excludeCode,
  label,
  compact = false,
}: CurrencySelectorButtonProps) {
  const [open, setOpen] = useState(false);
  const { locale } = useLanguage();
  const info = getCurrency(code);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`group flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white text-left transition-all hover:border-[#0057ff]/60 hover:bg-slate-50/70 ${
          compact ? "px-3 py-2" : "w-full px-3.5 py-2.5"
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="text-xl leading-none">{info?.flag ?? "🌐"}</span>
          <div className="min-w-0">
            <div className="text-sm font-bold text-slate-900 leading-tight">
              {code}
            </div>
            {!compact && (
              <div className="truncate text-xs text-slate-500">
                {locale === "zh" ? info?.zhName : info?.name}
              </div>
            )}
          </div>
        </div>
        <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:text-[#0057ff]" />
      </button>

      <CurrencySelectModal
        open={open}
        onClose={() => setOpen(false)}
        onSelect={onChange}
        selectedCodes={[code]}
        excludeCodes={excludeCode ? [excludeCode] : []}
        title={label}
      />
    </>
  );
}
