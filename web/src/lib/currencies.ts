import rawCurrencies from "@/data/currencies.json";

export interface RawCurrency {
  name: string;
  desc: string;
  symbol: string;
  status: number;
}

export type CurrencyRegion =
  | "Popular"
  | "Asia-Pacific"
  | "Americas"
  | "Europe"
  | "Middle East & Africa";

export interface CurrencyInfo {
  code: string;
  name: string;
  zhName: string;
  symbol: string;
  flag: string;
  countryCode: string;
  region: CurrencyRegion;
  popular: boolean;
}

const POPULAR_CODES = new Set([
  "USD",
  "CNY",
  "EUR",
  "GBP",
  "JPY",
  "HKD",
  "AUD",
  "CAD",
  "SGD",
  "CHF",
  "KRW",
  "TWD",
  "THB",
  "MYR",
  "INR",
  "NZD",
]);

const ZH_NAMES: Record<string, string> = {
  USD: "美元",
  CNY: "人民币",
  EUR: "欧元",
  GBP: "英镑",
  JPY: "日元",
  HKD: "港币",
  AUD: "澳元",
  CAD: "加元",
  SGD: "新加坡元",
  CHF: "瑞士法郎",
  KRW: "韩元",
  TWD: "新台币",
  THB: "泰铢",
  MYR: "马来西亚林吉特",
  IDR: "印尼盾",
  PHP: "菲律宾比索",
  VND: "越南盾",
  INR: "印度卢比",
  RUB: "俄罗斯卢布",
  MXN: "墨西哥比索",
  BRL: "巴西雷亚尔",
  ARS: "阿根廷比索",
  CLP: "智利比索",
  COP: "哥伦比亚比索",
  PEN: "秘鲁索尔",
  SEK: "瑞典克朗",
  NOK: "挪威克朗",
  DKK: "丹麦克朗",
  ISK: "冰岛克朗",
  PLN: "波兰兹罗提",
  CZK: "捷克克朗",
  HUF: "匈牙利福林",
  RON: "罗马尼亚列伊",
  TRY: "土耳其里拉",
  ILS: "以色列新谢克尔",
  AED: "阿联酋迪拉姆",
  SAR: "沙特里亚尔",
  QAR: "卡塔尔里亚尔",
  EGP: "埃及镑",
  ZAR: "南非兰特",
  NGN: "尼日利亚奈拉",
  KES: "肯尼亚先令",
  MAD: "摩洛哥迪拉姆",
  PKR: "巴基斯坦卢比",
  BDT: "孟加拉塔卡",
  UAH: "乌克兰格里夫纳",
  MOP: "澳门元",
  KWD: "科威特第纳尔",
  BHD: "巴林第纳尔",
  OMR: "阿曼里亚尔",
  JOD: "约旦第纳尔",
  KZT: "哈萨克斯坦坚戈",
  LKR: "斯里兰卡卢比",
  NPR: "尼泊尔卢比",
  MMK: "缅甸元",
  KHR: "柬埔寨瑞尔",
  LAK: "老挝基普",
  MNT: "蒙古图格里克",
  BND: "文莱元",
  FJD: "斐济元",
  GEL: "格鲁吉亚拉里",
  AZN: "阿塞拜疆马纳特",
  BYN: "白俄罗斯卢布",
  RSD: "塞尔维亚第纳尔",
  UZS: "乌兹别克斯坦苏姆",
  ZWG: "津巴布韦金",
};

const SPECIAL_COUNTRY_CODES: Record<string, string> = {
  EUR: "EU",
  ANG: "CW",
  XAF: "CM",
  XCD: "AG",
  XOF: "SN",
  XPF: "PF",
  ZWG: "ZW",
  TRY: "TR",
};

const EUROPE_CODES = new Set([
  "EUR", "GBP", "CHF", "SEK", "NOK", "DKK", "ISK", "PLN", "CZK", "HUF",
  "RON", "UAH", "RUB", "ALL", "BAM", "BYN", "GIP", "MDL", "MKD", "RSD",
  "GEL", "AMD", "AZN", "TRY",
]);

const AMERICAS_CODES = new Set([
  "USD", "CAD", "MXN", "BRL", "ARS", "CLP", "COP", "PEN", "ANG", "AWG",
  "BBD", "BMD", "BOB", "BSD", "BZD", "CRC", "CUP", "DOP", "FKP", "GTQ",
  "GYD", "HNL", "HTG", "JMD", "KYD", "NIO", "PAB", "PYG", "SRD", "TTD",
  "UYU", "VES", "XCD",
]);

const APAC_CODES = new Set([
  "AUD", "CNY", "HKD", "SGD", "IDR", "MYR", "PHP", "TWD", "JPY", "INR",
  "KRW", "THB", "VND", "PKR", "BDT", "AFN", "BND", "BTN", "FJD", "KGS",
  "KHR", "KZT", "LAK", "LKR", "MMK", "MNT", "MOP", "MVR", "NPR", "PGK",
  "SBD", "TJS", "TMT", "TOP", "TVD", "UZS", "VUV", "WST", "XPF",
]);

const SPECIAL_FLAGS: Record<string, string> = {
  TWD: "🌏",
};

function countryCodeToFlag(cc: string, code: string): string {
  if (SPECIAL_FLAGS[code]) return SPECIAL_FLAGS[code];
  if (!/^[A-Z]{2}$/.test(cc)) return "🌐";
  const offset = 127397;
  return String.fromCodePoint(
    cc.charCodeAt(0) + offset,
    cc.charCodeAt(1) + offset
  );
}

function getRegion(code: string): CurrencyRegion {
  if (APAC_CODES.has(code)) return "Asia-Pacific";
  if (AMERICAS_CODES.has(code)) return "Americas";
  if (EUROPE_CODES.has(code)) return "Europe";
  return "Middle East & Africa";
}

export const CURRENCIES: CurrencyInfo[] = (rawCurrencies as RawCurrency[]).map(
  (item) => {
    const code = item.name.toUpperCase();
    const countryCode = SPECIAL_COUNTRY_CODES[code] ?? code.slice(0, 2);
    return {
      code,
      name: item.desc,
      zhName: ZH_NAMES[code] ?? item.desc,
      symbol: item.symbol,
      flag: countryCodeToFlag(countryCode, code),
      countryCode,
      region: getRegion(code),
      popular: POPULAR_CODES.has(code),
    };
  }
);

export const CURRENCY_MAP: Record<string, CurrencyInfo> = Object.fromEntries(
  CURRENCIES.map((c) => [c.code, c])
);

export function getCurrency(code: string): CurrencyInfo | undefined {
  return CURRENCY_MAP[code.toUpperCase()];
}

export const POPULAR_PAIRS: Array<{ from: string; to: string }> = [
  { from: "USD", to: "CNY" },
  { from: "CNY", to: "USD" },
  { from: "USD", to: "EUR" },
  { from: "EUR", to: "USD" },
  { from: "USD", to: "JPY" },
  { from: "CNY", to: "JPY" },
  { from: "EUR", to: "CNY" },
  { from: "GBP", to: "CNY" },
  { from: "HKD", to: "CNY" },
  { from: "AUD", to: "CNY" },
  { from: "SGD", to: "CNY" },
  { from: "USD", to: "HKD" },
  { from: "USD", to: "GBP" },
  { from: "GBP", to: "USD" },
  { from: "USD", to: "AUD" },
  { from: "AUD", to: "USD" },
  { from: "USD", to: "CAD" },
  { from: "CAD", to: "CNY" },
  { from: "USD", to: "SGD" },
  { from: "USD", to: "KRW" },
  { from: "CNY", to: "KRW" },
  { from: "USD", to: "TWD" },
  { from: "CNY", to: "TWD" },
  { from: "USD", to: "THB" },
  { from: "CNY", to: "THB" },
  { from: "EUR", to: "GBP" },
  { from: "EUR", to: "JPY" },
  { from: "USD", to: "CHF" },
  { from: "USD", to: "INR" },
  { from: "USD", to: "MXN" },
  { from: "USD", to: "BRL" },
  { from: "USD", to: "MYR" },
  { from: "CNY", to: "MYR" },
  { from: "USD", to: "VND" },
  { from: "USD", to: "IDR" },
  { from: "USD", to: "PHP" },
  { from: "USD", to: "AED" },
  { from: "CNY", to: "HKD" },
  { from: "CNY", to: "EUR" },
  { from: "CNY", to: "GBP" },
];

export function parsePairSlug(
  slug: string
): { from: string; to: string } | null {
  const match = slug.toLowerCase().match(/^([a-z]{3})-to-([a-z]{3})$/);
  if (!match) return null;
  const from = match[1].toUpperCase();
  const to = match[2].toUpperCase();
  if (!CURRENCY_MAP[from] || !CURRENCY_MAP[to] || from === to) return null;
  return { from, to };
}

export function formatCurrencyValue(value: number, maxDecimals = 4): string {
  if (!Number.isFinite(value)) return "0";
  const abs = Math.abs(value);
  if (abs === 0) return "0";
  let decimals = 2;
  if (abs < 0.01) decimals = Math.min(6, Math.max(maxDecimals, 4));
  else if (abs < 1) decimals = Math.min(4, maxDecimals);
  else if (abs >= 1000) decimals = 2;
  else decimals = Math.min(maxDecimals, 4);

  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: abs >= 1 && abs < 100000 ? 2 : 0,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatExchangeRate(rate: number): string {
  if (!Number.isFinite(rate) || rate <= 0) return "—";
  if (rate >= 100) {
    return new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(rate);
  }
  if (rate >= 1) {
    return new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 4,
      maximumFractionDigits: 4,
    }).format(rate);
  }
  if (rate >= 0.001) {
    return new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 4,
      maximumFractionDigits: 5,
    }).format(rate);
  }
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 6,
    maximumFractionDigits: 6,
  }).format(rate);
}

/**
 * Safe recursive-descent arithmetic parser for converter input
 * Supports +, -, *, ×, /, ÷, %, parentheses, decimals.
 */
export function evaluateExpression(raw: string): number | null {
  const cleaned = raw
    .replace(/,/g, "")
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/%/g, "/100")
    .replace(/\s+/g, "");

  if (!cleaned || !/^[0-9+\-*/.()]+$/.test(cleaned)) {
    return null;
  }

  let pos = 0;

  function parseExpression(): number {
    let left = parseTerm();
    while (pos < cleaned.length && (cleaned[pos] === "+" || cleaned[pos] === "-")) {
      const op = cleaned[pos++];
      const right = parseTerm();
      left = op === "+" ? left + right : left - right;
    }
    return left;
  }

  function parseTerm(): number {
    let left = parseFactor();
    while (pos < cleaned.length && (cleaned[pos] === "*" || cleaned[pos] === "/")) {
      const op = cleaned[pos++];
      const right = parseFactor();
      if (op === "*") left *= right;
      else {
        if (right === 0) return NaN;
        left /= right;
      }
    }
    return left;
  }

  function parseFactor(): number {
    if (cleaned[pos] === "+") {
      pos++;
      return parseFactor();
    }
    if (cleaned[pos] === "-") {
      pos++;
      return -parseFactor();
    }
    if (cleaned[pos] === "(") {
      pos++;
      const val = parseExpression();
      if (cleaned[pos] === ")") pos++;
      return val;
    }
    const start = pos;
    let seenDot = false;
    while (
      pos < cleaned.length &&
      ((cleaned[pos] >= "0" && cleaned[pos] <= "9") ||
        (cleaned[pos] === "." && !seenDot))
    ) {
      if (cleaned[pos] === ".") seenDot = true;
      pos++;
    }
    if (start === pos) return NaN;
    return parseFloat(cleaned.slice(start, pos));
  }

  const result = parseExpression();
  if (pos !== cleaned.length || !Number.isFinite(result)) {
    return null;
  }
  return result;
}
