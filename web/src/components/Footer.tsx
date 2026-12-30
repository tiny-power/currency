"use client";

import Link from "next/link";
import Image from "next/image";
import { useLanguage } from "./LanguageProvider";

const FOOTER_PAIRS = [
  { from: "USD", to: "CNY" },
  { from: "EUR", to: "CNY" },
  { from: "USD", to: "EUR" },
  { from: "USD", to: "JPY" },
  { from: "GBP", to: "CNY" },
  { from: "HKD", to: "CNY" },
  { from: "AUD", to: "CNY" },
  { from: "CNY", to: "JPY" },
];

export function Footer() {
  const { locale, t } = useLanguage();

  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="relative h-8 w-8 overflow-hidden rounded-lg ring-1 ring-black/5">
                <Image
                  src="/icon.png"
                  alt="FXConvert"
                  fill
                  className="object-cover"
                  sizes="32px"
                />
              </div>
              <span className="text-base font-bold text-slate-900">
                FXConvert
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-slate-500">
              {t.footer.tagline}
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              {t.footer.product}
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
              <li>
                <Link href="/" className="hover:text-[#0057ff] transition-colors">
                  {t.nav.converter}
                </Link>
              </li>
              <li>
                <Link
                  href="/charts"
                  className="hover:text-[#0057ff] transition-colors"
                >
                  {t.nav.charts}
                </Link>
              </li>
              <li>
                <Link
                  href="/currencies"
                  className="hover:text-[#0057ff] transition-colors"
                >
                  {t.nav.currencies}
                </Link>
              </li>
              <li>
                <Link
                  href="/#download-app"
                  className="hover:text-[#0057ff] transition-colors"
                >
                  {t.nav.getApp}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              {t.footer.popular}
            </h3>
            <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-slate-600">
              {FOOTER_PAIRS.map((pair) => (
                <li key={`${pair.from}-${pair.to}`}>
                  <Link
                    href={`/convert/${pair.from.toLowerCase()}-to-${pair.to.toLowerCase()}`}
                    className="hover:text-[#0057ff] transition-colors"
                  >
                    {pair.from} → {pair.to}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              {t.footer.legal}
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
              <li>
                <Link
                  href="/privacy"
                  className="hover:text-[#0057ff] transition-colors"
                >
                  {t.footer.privacy}
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="hover:text-[#0057ff] transition-colors"
                >
                  {t.footer.terms}
                </Link>
              </li>
              <li>
                <a
                  href="/sitemap.xml"
                  className="hover:text-[#0057ff] transition-colors"
                >
                  {locale === "zh" ? "站点地图 (Sitemap)" : "XML Sitemap"}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-slate-100 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {t.footer.copyright}</p>
          <p>{t.footer.disclaimer}</p>
        </div>
      </div>
    </footer>
  );
}
