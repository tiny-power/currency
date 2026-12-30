"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Globe, Menu, Smartphone, X } from "lucide-react";
import { useState } from "react";
import { useLanguage } from "./LanguageProvider";

export function Navbar() {
  const pathname = usePathname();
  const { locale, toggleLocale, t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);

  const links = [
    { href: "/", label: t.nav.converter },
    { href: "/charts", label: t.nav.charts },
    { href: "/currencies", label: t.nav.currencies },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="relative h-9 w-9 overflow-hidden rounded-xl shadow-sm ring-1 ring-black/5 transition-transform group-hover:scale-105">
            <Image
              src="/icon.png"
              alt="FXConvert"
              fill
              className="object-cover"
              sizes="36px"
              priority
            />
          </div>
          <div className="flex flex-col">
            <span className="text-base font-bold tracking-tight text-slate-900 leading-none">
              FXConvert
            </span>
            <span className="mt-0.5 text-[11px] font-medium text-slate-500 leading-none">
              152+ Currencies
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {links.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/" || pathname.startsWith("/convert")
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-[#eaf1ff] text-[#0057ff]"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleLocale}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50"
            aria-label="Switch language"
          >
            <Globe className="h-3.5 w-3.5 text-[#0057ff]" />
            <span>{locale === "zh" ? "EN" : "中文"}</span>
          </button>

          <Link
            href="/#download-app"
            className="hidden items-center gap-1.5 rounded-lg bg-[#0057ff] px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#0046d1] sm:inline-flex"
          >
            <Smartphone className="h-3.5 w-3.5" />
            <span>{t.nav.getApp}</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 md:hidden"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            {links.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/" || pathname.startsWith("/convert")
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-lg px-3 py-2.5 text-sm font-medium ${
                    active
                      ? "bg-[#eaf1ff] text-[#0057ff]"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/#download-app"
              onClick={() => setMobileOpen(false)}
              className="mt-1 inline-flex items-center justify-center gap-2 rounded-lg bg-[#0057ff] px-3 py-2.5 text-sm font-semibold text-white"
            >
              <Smartphone className="h-4 w-4" />
              <span>{t.nav.getApp}</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
