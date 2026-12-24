
import Link from "next/link";
import { setRequestLocale } from "next-intl/server";

import GoldRateSection from "@/components/public/GoldRateSection";

export default async function PublicHomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const isRTL = locale === "fa";

  return (
    <div className="overflow-hidden">

      {/* Hero Section */}
      <section className="relative isolate flex min-h-[620px] items-center border-b border-white/5">

        {/* Background Effects */}
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -right-40 top-10 h-[450px] w-[450px] rounded-full bg-[#c9a45c]/10 blur-[140px]" />
          <div className="absolute -bottom-40 -left-40 h-[400px] w-[400px] rounded-full bg-[#c9a45c]/5 blur-[120px]" />

          <div className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent,#080b0a)]" />
        </div>

        <div className="mx-auto grid w-full max-w-7xl items-center gap-16 px-5 py-24 lg:grid-cols-2 lg:px-8">

          {/* Hero Content */}
          <div className={isRTL ? "text-right" : "text-left"}>

            <div className="mb-8 inline-flex items-center gap-3 rounded-full border border-[#c9a45c]/20 bg-[#c9a45c]/5 px-4 py-2">
              <span className="h-2 w-2 rounded-full bg-[#d8b56d]" />

              <span className="text-xs font-medium tracking-wide text-[#d8b56d]">
                {isRTL
                  ? "مرجع رسمی اتحادیه زرگران افغانستان"
                  : "Official Afghan Gold & Jewelry Union"}
              </span>
            </div>

            <h1 className="max-w-2xl text-4xl font-bold leading-[1.5] tracking-tight text-white sm:text-5xl lg:text-6xl">
              {isRTL ? (
                <>
                  اعتبار در معاملات،
                  <span className="block text-[#d8b56d]">
                    شفافیت در نرخ طلا
                  </span>
                </>
              ) : (
                <>
                  Trust in Trade,
                  <span className="block text-[#d8b56d]">
                    Transparency in Gold Rates
                  </span>
                </>
              )}
            </h1>

            <p className="mt-7 max-w-xl text-base leading-9 text-gray-400">
              {isRTL
                ? "پلتفرم رسمی اتحادیه زرگران افغانستان برای نشر نرخ‌های معتبر طلا، اطلاع‌رسانی و ایجاد ارتباط دیجیتالی میان اتحادیه و طلافروشی‌ها."
                : "The official digital platform of the Afghan Gold & Jewelry Union for publishing trusted gold rates, sharing announcements, and connecting jewelry businesses."}
            </p>

            <div className={`mt-10 flex  gap-4 ${isRTL ? "justify-start" : "justify-start"}`}>
              <Link
                href={`/${locale}/rates`}
                className="rounded-xl bg-[#c9a45c] px-7 py-3.5 text-sm font-bold text-[#10120e] transition hover:bg-[#e0c17e]"
              >
                {isRTL ? "مشاهده نرخ طلا" : "View Gold Rates"}
              </Link>

              <Link
                href={`/${locale}/about`}
                className="rounded-xl border border-white/15 px-7 py-3.5 text-sm font-semibold text-white transition hover:border-[#c9a45c]/50 hover:text-[#d8b56d]"
              >
                {isRTL ? "درباره اتحادیه" : "About the Union"}
              </Link>
            </div>

            <div className="mt-14 flex flex-wrap items-center gap-8 border-t border-white/10 pt-8">
              <div>
                <p className="text-2xl font-bold text-[#d8b56d]">24K</p>
                <p className="mt-1 text-xs text-gray-500">
                  {isRTL ? "عیار خالص" : "Pure Gold"}
                </p>
              </div>

              <div className="h-10 w-px bg-white/10" />

              <div>
                <p className="text-2xl font-bold text-[#d8b56d]">AFN</p>
                <p className="mt-1 text-xs text-gray-500">
                  {isRTL ? "واحد پول" : "Currency"}
                </p>
              </div>

              <div className="h-10 w-px bg-white/10" />

              <div>
                <p className="text-2xl font-bold text-[#d8b56d]">API</p>
                <p className="mt-1 text-xs text-gray-500">
                  {isRTL ? "اتصال دیجیتالی" : "Digital Integration"}
                </p>
              </div>
            </div>
          </div>

          {/* Hero Visual */}
          <div className="relative mx-auto w-full max-w-md">
            <div className="absolute inset-5 rounded-full bg-[#c9a45c]/10 blur-[80px]" />

            <div className="relative rounded-[32px] border border-[#c9a45c]/20 bg-gradient-to-br from-[#202019] via-[#11140f] to-[#090c0a] p-8 shadow-2xl shadow-black/40">

              <div className="flex items-center justify-between border-b border-white/10 pb-6">
                <div>
                  <p className="text-xs text-gray-500">
                    {isRTL ? "اتحادیه زرگران افغانستان" : "Afghan Gold & Jewelry Union"}
                  </p>

                  <h2 className="mt-2 text-lg font-semibold text-white">
                    {isRTL ? "شفافیت و اعتبار" : "Trust & Transparency"}
                  </h2>
                </div>

                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#c9a45c]/30 bg-[#c9a45c]/10 text-2xl text-[#d8b56d]">
                  ✦
                </div>
              </div>

              <div className="py-12 text-center">
                <div className="mx-auto flex h-40 w-40 items-center justify-center rounded-full border border-[#c9a45c]/30 bg-gradient-to-br from-[#c9a45c]/15 to-transparent shadow-[0_0_70px_rgba(201,164,92,0.08)]">
                  <span className="text-7xl text-[#d8b56d]">✧</span>
                </div>

                <h3 className="mt-8 text-2xl font-bold text-white">
                  {isRTL ? "بازار طلای افغانستان" : "Afghanistan Gold Market"}
                </h3>

                <p className="mt-3 text-sm text-gray-500">
                  {isRTL
                    ? "یک مرجع، اطلاعات معتبر"
                    : "One Authority, Trusted Information"}
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-black/20 p-5">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-400">
                    {isRTL ? "اطلاع‌رسانی رسمی" : "Official Information"}
                  </span>

                  <span className="text-xs text-[#d8b56d]">
                    AFJ Union
                  </span>
                </div>

                <p className="mt-3 text-sm leading-7 text-gray-300">
                  {isRTL
                    ? "نرخ‌های طلا و اعلامیه‌های اتحادیه از یک مرجع رسمی."
                    : "Gold rates and union announcements from one official source."}
                </p>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* Gold Rates */}
      <GoldRateSection />

      {/* Announcements Preview */}
      <section className="border-y border-white/5 bg-[#0c100e] py-20">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-8 px-5 text-center sm:flex-row sm:text-start lg:px-8">

          <div>
            <p className="mb-3 text-xs font-semibold tracking-[0.25em] text-[#c9a45c]">
              {isRTL ? "اطلاعیه‌های رسمی" : "OFFICIAL ANNOUNCEMENTS"}
            </p>

            <h2 className="text-3xl font-bold text-white">
              {isRTL ? "آخرین اخبار و اعلامیه‌ها" : "Latest News & Announcements"}
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-7 text-gray-400">
              {isRTL
                ? "از آخرین اطلاعیه‌ها، تصمیمات و خبرهای رسمی اتحادیه آگاه شوید."
                : "Stay informed about the latest official news, decisions, and announcements from the union."}
            </p>
          </div>

          <Link
            href={`/${locale}/announcements`}
            className="shrink-0 rounded-xl border border-[#c9a45c]/40 px-6 py-3 text-sm font-semibold text-[#d8b56d] transition hover:bg-[#c9a45c]/10"
          >
            {isRTL ? "مشاهده همه اعلامیه‌ها ←" : "View All Announcements →"}
          </Link>
        </div>
      </section>

      {/* API Section */}
      <section className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
        <div className="relative overflow-hidden rounded-[28px] border border-[#c9a45c]/20 bg-gradient-to-br from-[#1b1b13] to-[#0c100e] p-8 sm:p-12 lg:p-16">

          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#c9a45c]/10 blur-[90px]" />

          <div className="relative grid items-center gap-12 lg:grid-cols-2">

            <div>
              <p className="mb-4 text-xs font-semibold tracking-[0.25em] text-[#c9a45c]">
                {isRTL ? "زیرساخت دیجیتالی اتحادیه" : "UNION DIGITAL INFRASTRUCTURE"}
              </p>

              <h2 className="text-3xl font-bold leading-relaxed text-white sm:text-4xl">
                {isRTL
                  ? "نرخ رسمی اتحادیه را به وب‌سایت فروشگاه خود وصل کنید."
                  : "Connect Official Union Rates to Your Store Website."}
              </h2>

              <p className="mt-5 max-w-xl text-sm leading-8 text-gray-400">
                {isRTL
                  ? "با استفاده از API رسمی اتحادیه، نرخ‌های منتشرشده طلا را مستقیماً در وب‌سایت طلافروشی خود نمایش دهید."
                  : "Use the union's official API to display published gold rates directly on your jewelry store website."}
              </p>

              <Link
                href={`/${locale}/api-docs`}
                className="mt-8 inline-flex rounded-xl bg-[#c9a45c] px-7 py-3.5 text-sm font-bold text-[#10120e] transition hover:bg-[#e0c17e]"
              >
                {isRTL ? "مشاهده مستندات API" : "Explore API Documentation"}
              </Link>
            </div>

            {/* API Preview */}
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#080b0a] shadow-2xl">
              <div className="flex items-center gap-2 border-b border-white/10 px-5 py-4">
                <span className="h-2.5 w-2.5 rounded-full bg-red-400/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-yellow-400/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-green-400/70" />

                <span className="ms-3 text-xs text-gray-500">
                  Union Gold Rates API
                </span>
              </div>

              <div className="overflow-x-auto p-6 font-mono text-xs leading-8 sm:text-sm">
                <p className="text-gray-500">{"// Latest published gold rates"}</p>

                <p>
                  <span className="text-purple-400">GET</span>{" "}
                  <span className="text-green-300">/api/rates/latest</span>
                </p>

                <div className="my-4 border-t border-white/10" />

                <p className="text-gray-400">{"{"}</p>
                <p className="ps-5 text-blue-300">&quot;success&quot;: true,</p>
                <p className="ps-5 text-blue-300">&quot;data&quot;: {"{"}</p>
                <p className="ps-10 text-[#d8b56d]">&quot;rates&quot;: [...]</p>
                <p className="ps-5 text-blue-300">{"}"}</p>
                <p className="text-gray-400">{"}"}</p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="border-t border-white/5 bg-[#0c100e] py-20">
        <div className="mx-auto max-w-4xl px-5 text-center">

          <p className="mb-4 text-xs font-semibold tracking-[0.25em] text-[#c9a45c]">
            {isRTL ? "درباره ما" : "ABOUT US"}
          </p>

          <h2 className="text-3xl font-bold text-white sm:text-4xl">
            {isRTL
              ? "یک مرجع برای بازار زرگری افغانستان"
              : "One Authority for Afghanistan's Gold Market"}
          </h2>

          <p className="mt-6 text-sm leading-9 text-gray-400">
            {isRTL
              ? "اتحادیه زرگران افغانستان با هدف ایجاد هماهنگی، اطلاع‌رسانی رسمی و فراهم‌سازی دسترسی به اطلاعات معتبر بازار طلا، این بستر دیجیتالی را ایجاد کرده است."
              : "The Afghan Gold & Jewelry Union provides this digital platform to support coordination, official communication, and access to trusted gold market information."}
          </p>

          <Link
            href={`/${locale}/about`}
            className="mt-8 inline-block text-sm font-semibold text-[#d8b56d] transition hover:text-white"
          >
            {isRTL ? "بیشتر درباره اتحادیه ←" : "Learn More About the Union →"}
          </Link>

        </div>
      </section>

    </div>
  );
}
