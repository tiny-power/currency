"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeftRight,
  ArrowUpRight,
  Loader2,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import type { HistoryRange, HistoryResponse } from "@/lib/fx-api";
import { formatExchangeRate, getCurrency } from "@/lib/currencies";
import { CurrencySelectorButton } from "./CurrencyPicker";
import { useLanguage } from "./LanguageProvider";

const RANGES: HistoryRange[] = ["7D", "30D", "90D", "1Y"];

interface InteractiveChartProps {
  initialBase?: string;
  initialTarget?: string;
  initialData?: HistoryResponse | null;
  allowPairChange?: boolean;
  showExplorerLink?: boolean;
}

export function InteractiveChart({
  initialBase = "USD",
  initialTarget = "CNY",
  initialData = null,
  allowPairChange = true,
  showExplorerLink = false,
}: InteractiveChartProps) {
  const { locale, t } = useLanguage();
  const [base, setBase] = useState(initialBase.toUpperCase());
  const [target, setTarget] = useState(initialTarget.toUpperCase());
  const [range, setRange] = useState<HistoryRange>("90D");
  const [fetchedKey, setFetchedKey] = useState<string | null>(
    initialData ? `${initialBase.toUpperCase()}-${initialTarget.toUpperCase()}-90D` : null
  );
  const [data, setData] = useState<HistoryResponse | null>(initialData);
  const [errorKey, setErrorKey] = useState<string | null>(null);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const currentKey = `${base}-${target}-${range}`;
  const loading = fetchedKey !== currentKey && errorKey !== currentKey;
  const error = errorKey === currentKey;

  useEffect(() => {
    if (fetchedKey === currentKey) return;

    const controller = new AbortController();

    fetch(`/api/history?from=${base}&to=${target}&range=${range}`, {
      signal: controller.signal,
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed");
        return res.json() as Promise<HistoryResponse>;
      })
      .then((json) => {
        setData(json);
        setFetchedKey(currentKey);
        setErrorKey(null);
        setHoverIndex(null);
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        setErrorKey(currentKey);
      });

    return () => controller.abort();
  }, [base, target, range, currentKey, fetchedKey]);

  const points = useMemo(() => data?.points ?? [], [data]);
  const activeIndex =
    hoverIndex !== null && hoverIndex < points.length
      ? hoverIndex
      : points.length - 1;
  const activePoint = points[activeIndex];
  const firstPoint = points[0];

  const dynamicChangePct = useMemo(() => {
    if (!firstPoint || !activePoint || firstPoint.rate === 0) return 0;
    return ((activePoint.rate - firstPoint.rate) / firstPoint.rate) * 100;
  }, [firstPoint, activePoint]);

  const isDown = dynamicChangePct < 0;
  const strokeColor = isDown ? "#e11d48" : "#0ea84d";
  const gradientId = `fx-grad-${base}-${target}-${isDown ? "down" : "up"}`;

  // SVG chart coordinate system
  const width = 760;
  const height = 270;
  const padX = 16;
  const padY = 24;

  const geometry = useMemo(() => {
    if (points.length === 0) return null;
    const rates = points.map((p) => p.rate);
    const min = Math.min(...rates);
    const max = Math.max(...rates);
    const span = Math.max(max - min, min * 0.002, 0.0001);
    const minY = min - span * 0.14;
    const maxY = max + span * 0.14;

    const coords = points.map((p, idx) => {
      const x =
        points.length === 1
          ? width / 2
          : padX + (idx / (points.length - 1)) * (width - padX * 2);
      const y =
        padY +
        (1 - (p.rate - minY) / (maxY - minY)) * (height - padY * 2);
      return { x, y, ...p };
    });

    const linePath = coords
      .map((pt, i) => `${i === 0 ? "M" : "L"} ${pt.x.toFixed(2)} ${pt.y.toFixed(2)}`)
      .join(" ");

    const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(2)} ${height} L ${coords[0].x.toFixed(2)} ${height} Z`;

    return { coords, linePath, areaPath, min, max };
  }, [points]);

  const handlePointer = (clientX: number) => {
    if (!svgRef.current || points.length === 0) return;
    const rect = svgRef.current.getBoundingClientRect();
    const ratio = (clientX - rect.left) / rect.width;
    const clamped = Math.max(0, Math.min(1, ratio));
    const idx = Math.round(clamped * (points.length - 1));
    setHoverIndex(idx);
  };

  const baseInfo = getCurrency(base);
  const targetInfo = getCurrency(target);

  const handleSwap = () => {
    setBase(target);
    setTarget(base);
  };

  const formatShortDate = (dateStr: string) => {
    const [y, m, d] = dateStr.split("-");
    if (!y || !m || !d) return dateStr;
    return locale === "zh" ? `${Number(m)}月${Number(d)}日` : `${m}/${d}/${y}`;
  };

  return (
    <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xl shadow-slate-900/[0.03] sm:p-6">
      {/* Header Row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-500">
            <span>
              {baseInfo?.flag} {base} → {targetInfo?.flag} {target}
            </span>
            <span className="text-slate-300">·</span>
            <span>
              1 {base} ={" "}
              {locale === "zh" ? targetInfo?.zhName : targetInfo?.name}
            </span>
          </div>

          <div className="mt-1.5 flex flex-wrap items-baseline gap-3">
            <span className="font-mono text-3xl font-extrabold tracking-tight text-slate-900 tabular-nums sm:text-4xl">
              {activePoint ? formatExchangeRate(activePoint.rate) : "—"}
              <span className="ml-1.5 text-lg font-semibold text-slate-400">
                {target}
              </span>
            </span>

            {activePoint && (
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold tabular-nums ${
                  isDown
                    ? "bg-rose-50 text-rose-600"
                    : "bg-emerald-50 text-emerald-600"
                }`}
              >
                {isDown ? (
                  <TrendingDown className="h-3.5 w-3.5" />
                ) : (
                  <TrendingUp className="h-3.5 w-3.5" />
                )}
                {dynamicChangePct >= 0 ? "+" : ""}
                {dynamicChangePct.toFixed(2)}%
              </span>
            )}

            {activePoint && (
              <span className="text-xs font-medium text-slate-400 tabular-nums">
                {formatShortDate(activePoint.date)}
              </span>
            )}
          </div>
        </div>

        {/* Range Switcher */}
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl bg-slate-100 p-1">
            {RANGES.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                  range === r
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {r}
              </button>
            ))}
          </div>
          {!allowPairChange && (
            <button
              type="button"
              onClick={handleSwap}
              title={t.chart.swap}
              className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 transition-colors hover:border-[#0057ff] hover:text-[#0057ff]"
            >
              <ArrowLeftRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Pair Selectors */}
      {allowPairChange && (
        <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-2.5 sm:max-w-xl">
          <CurrencySelectorButton
            code={base}
            onChange={(c) => {
              if (c === target) handleSwap();
              else setBase(c);
            }}
            label={t.pairPage.fromLabel}
            compact
          />
          <button
            type="button"
            onClick={handleSwap}
            aria-label={t.chart.swap}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 transition-colors hover:border-[#0057ff] hover:bg-[#eaf1ff] hover:text-[#0057ff]"
          >
            <ArrowLeftRight className="h-4 w-4" />
          </button>
          <CurrencySelectorButton
            code={target}
            onChange={(c) => {
              if (c === base) handleSwap();
              else setTarget(c);
            }}
            label={t.pairPage.toLabel}
            compact
          />
        </div>
      )}

      {/* Interactive SVG Chart Canvas */}
      <div className="relative mt-5 h-[250px] w-full select-none sm:h-[270px]">
        {loading && !geometry && (
          <div className="flex h-full items-center justify-center gap-2 text-sm text-slate-400">
            <Loader2 className="h-5 w-5 animate-spin text-[#0057ff]" />
            <span>{t.chart.loading}</span>
          </div>
        )}

        {error && !geometry && (
          <div className="flex h-full items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 text-sm text-slate-500">
            {t.chart.error}
          </div>
        )}

        {geometry && (
          <>
            <svg
              ref={svgRef}
              viewBox={`0 0 ${width} ${height}`}
              preserveAspectRatio="none"
              className="h-full w-full cursor-crosshair overflow-visible touch-none"
              onMouseMove={(e) => handlePointer(e.clientX)}
              onMouseLeave={() => setHoverIndex(null)}
              onTouchMove={(e) => {
                if (e.touches[0]) handlePointer(e.touches[0].clientX);
              }}
              onTouchEnd={() => setHoverIndex(null)}
            >
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={strokeColor} stopOpacity="0.22" />
                  <stop offset="100%" stopColor={strokeColor} stopOpacity="0.01" />
                </linearGradient>
              </defs>

              {/* Subtle horizontal gridlines */}
              {[0.25, 0.5, 0.75].map((ratio) => (
                <line
                  key={ratio}
                  x1={padX}
                  x2={width - padX}
                  y1={height * ratio}
                  y2={height * ratio}
                  stroke="#e2e8f0"
                  strokeDasharray="4 4"
                  strokeWidth="1"
                />
              ))}

              {/* Area Fill */}
              <path d={geometry.areaPath} fill={`url(#${gradientId})`} />

              {/* Trend Line */}
              <path
                d={geometry.linePath}
                fill="none"
                stroke={strokeColor}
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Active Crosshair & Dot */}
              {geometry.coords[activeIndex] && (
                <>
                  <line
                    x1={geometry.coords[activeIndex].x}
                    x2={geometry.coords[activeIndex].x}
                    y1={padY / 2}
                    y2={height}
                    stroke={strokeColor}
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                    opacity="0.7"
                  />
                  <circle
                    cx={geometry.coords[activeIndex].x}
                    cy={geometry.coords[activeIndex].y}
                    r="8"
                    fill="#ffffff"
                    stroke={strokeColor}
                    strokeWidth="3"
                  />
                </>
              )}
            </svg>

            {loading && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-2xl bg-white/50 backdrop-blur-[1px]">
                <Loader2 className="h-6 w-6 animate-spin text-[#0057ff]" />
              </div>
            )}
          </>
        )}
      </div>

      {/* Period Stats Bar */}
      {data?.stats && (
        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-4">
          <div className="rounded-xl bg-slate-50 px-3.5 py-2.5">
            <div className="text-[11px] font-medium text-slate-500">
              {t.chart.high}
            </div>
            <div className="mt-0.5 font-mono text-sm font-bold text-slate-900 tabular-nums">
              {formatExchangeRate(data.stats.high)}
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 px-3.5 py-2.5">
            <div className="text-[11px] font-medium text-slate-500">
              {t.chart.low}
            </div>
            <div className="mt-0.5 font-mono text-sm font-bold text-slate-900 tabular-nums">
              {formatExchangeRate(data.stats.low)}
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 px-3.5 py-2.5">
            <div className="text-[11px] font-medium text-slate-500">
              {t.chart.average}
            </div>
            <div className="mt-0.5 font-mono text-sm font-bold text-slate-900 tabular-nums">
              {formatExchangeRate(data.stats.average)}
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 px-3.5 py-2.5">
            <div className="text-[11px] font-medium text-slate-500">
              {t.chart.change} ({range})
            </div>
            <div
              className={`mt-0.5 font-mono text-sm font-bold tabular-nums ${
                data.stats.changePct < 0 ? "text-rose-600" : "text-emerald-600"
              }`}
            >
              {data.stats.changePct >= 0 ? "+" : ""}
              {data.stats.changePct.toFixed(2)}%
            </div>
          </div>
        </div>
      )}

      {showExplorerLink && (
        <div className="mt-4 flex justify-end">
          <Link
            href={`/charts?from=${base}&to=${target}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0057ff] hover:underline"
          >
            <span>{t.chart.openFull}</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}
    </div>
  );
}
