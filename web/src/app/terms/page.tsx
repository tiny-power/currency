import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "服务条款 | Terms of Service",
  description: "FXConvert 网站与移动应用服务条款与免责声明。",
};

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-950">
        服务条款 · Terms of Service
      </h1>
      <p className="mt-2 text-xs text-slate-500">
        最后更新日期 / Last Updated: 2026-12-30
      </p>

      <div className="mt-8 space-y-6 rounded-3xl border border-slate-200 bg-white p-6 text-sm leading-relaxed text-slate-700 shadow-xs sm:p-8">
        <section>
          <h2 className="text-base font-bold text-slate-900">1. 服务说明</h2>
          <p className="mt-2">
            FXConvert 提供全球货币实时参考汇率换算、多币种计算与历史汇率走势展示功能。访问或使用本网站及移动应用，即表示您同意受本服务条款约束。
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-slate-900">2. 汇率数据免责声明</h2>
          <p className="mt-2">
            本平台展示的实时与历史汇率均为中间市场参考汇率（Mid-Market Rates），仅供个人日常参考与信息展示之用，不构成任何投资、外汇交易或财务建议。实际银行购汇、信用卡消费或跨境汇款汇率可能会因银行点差及手续费而有所不同。
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-slate-900">3. 知识产权与使用规范</h2>
          <p className="mt-2">
            FXConvert 的品牌标识、界面设计与软件代码均受相关法律保护。请勿对本服务接口进行恶意高频抓取或影响正常服务可用性的行为。
          </p>
        </section>
      </div>
    </article>
  );
}
