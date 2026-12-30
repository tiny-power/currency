import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "隐私政策 | Privacy Policy",
  description: "FXConvert 网站与移动应用隐私政策。",
};

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-950">
        隐私政策 · Privacy Policy
      </h1>
      <p className="mt-2 text-xs text-slate-500">
        最后更新日期 / Last Updated: 2026-12-30
      </p>

      <div className="mt-8 space-y-6 rounded-3xl border border-slate-200 bg-white p-6 text-sm leading-relaxed text-slate-700 shadow-xs sm:p-8">
        <section>
          <h2 className="text-base font-bold text-slate-900">1. 信息收集与使用</h2>
          <p className="mt-2">
            FXConvert（含网页版与 iOS / Android 移动应用）致力于保护您的个人隐私。本服务无需注册账号即可使用汇率换算与历史图表查询功能。您选择的常用货币列表与界面语言偏好仅保存在您设备的本地存储（LocalStorage / 本地数据库）中，不会上传至外部服务器。
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-slate-900">2. 网络请求与第三方服务</h2>
          <p className="mt-2">
            为提供最新中间市场汇率与历史趋势数据，应用会向汇率数据接口发起匿名网络请求。移动应用内的订阅与内购服务通过 Apple App Store / Google Play 及 RevenueCat 基础设施处理，相关支付信息由对应平台直接安全托管，FXConvert 不会获取您的银行卡或敏感支付信息。
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-slate-900">3. 数据安全与联系我们</h2>
          <p className="mt-2">
            所有网络通信均通过 HTTPS 加密传输。如您对本隐私政策有任何疑问或建议，请通过应用商店页面中的开发者支持联系方式与我们联系。
          </p>
        </section>
      </div>
    </article>
  );
}
