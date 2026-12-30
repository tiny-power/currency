import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/components/LanguageProvider";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://fxconvert.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "FXConvert - 实时多币种汇率换算器与历史汇率走势 | Live Currency Converter",
    template: "%s | FXConvert",
  },
  description:
    "FXConvert 提供全球 152+ 种货币的实时中间价汇率换算、多币种同屏计算器与 7D/30D/90D/1Y 历史汇率走势图。Convert 152+ world currencies with live mid-market rates.",
  keywords: [
    "汇率换算",
    "实时汇率",
    "美元兑人民币",
    "currency converter",
    "exchange rates",
    "FXConvert",
    "USD to CNY",
    "EUR to USD",
    "历史汇率走势",
  ],
  openGraph: {
    type: "website",
    siteName: "FXConvert",
    title: "FXConvert - 实时多币种汇率换算器 | Live Currency Converter",
    description:
      "支持 152+ 全球货币的实时汇率换算、内置算术计算器与交互式历史汇率图表。",
    images: [{ url: "/icon.png", width: 512, height: 512, alt: "FXConvert" }],
  },
  twitter: {
    card: "summary",
    title: "FXConvert - Instant Multi-Currency Converter",
    description:
      "Convert 152+ world currencies with real-time rates, built-in calculator, and historical charts.",
    images: ["/icon.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="zh-CN"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-[#f6f8fc] text-slate-900">
        <LanguageProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </LanguageProvider>
      </body>
    </html>
  );
}
