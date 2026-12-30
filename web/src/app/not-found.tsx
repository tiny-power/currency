import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <div className="rounded-2xl bg-[#eaf1ff] px-4 py-1.5 font-mono text-sm font-bold text-[#0057ff]">
        404
      </div>
      <h1 className="mt-4 text-3xl font-extrabold text-slate-950">
        未找到该页面或货币对
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        请检查货币代码是否正确（如 <code className="rounded bg-slate-100 px-1.5 py-0.5">/convert/usd-to-cny</code>），或返回首页继续换算。
      </p>
      <div className="mt-6 flex gap-3">
        <Link
          href="/"
          className="rounded-xl bg-[#0057ff] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0046d1]"
        >
          返回实时换算
        </Link>
        <Link
          href="/currencies"
          className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          浏览全部货币
        </Link>
      </div>
    </div>
  );
}
