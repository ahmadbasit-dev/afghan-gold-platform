import Link from "next/link";
import { setRequestLocale } from "next-intl/server";


export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const isRTL = locale === "fa";

  const values = [
    {
      icon: "◆",
      title: isRTL ? "شفافیت" : "Transparency",
      description: isRTL
        ? "تلاش برای فراهم‌سازی اطلاعات روشن و قابل دسترس درباره نرخ‌های طلا و اطلاعیه‌های رسمی."
        : "Promoting clear and accessible information about gold rates and official announcements.",
    },
    {
      icon: "✦",
      title: isRTL ? "اعتبار" : "Trust",
      description: isRTL
        ? "توجه به اعتبار اطلاعات و ایجاد فضای مناسب برای ارتباط میان فعالان بازار طلا."
        : "Supporting reliable information and better communication among gold market participants.",
    },
    {
      icon: "◎",
      title: isRTL ? "هماهنگی" : "Coordination",
      description: isRTL
        ? "تقویت ارتباط و هماهنگی میان اتحادیه و طلافروشی‌ها از طریق ابزارهای دیجیتالی."
        : "Strengthening communication between the union and jewelry businesses through digital tools.",
    },
    {
      icon: "↗",
      title: isRTL ? "نوآوری" : "Innovation",
      description: isRTL
        ? "استفاده از فناوری برای بهبود دسترسی به اطلاعات و توسعه خدمات دیجیتالی."
        : "Using technology to improve access to information and develop digital services.",
    },
  ];

  const responsibilities = [
    isRTL
      ? "فراهم‌سازی بستر اطلاع‌رسانی درباره نرخ‌های منتشرشده طلا."
      : "Providing a platform for communicating published gold rates.",
    isRTL
      ? "انتشار اطلاعیه‌ها و اطلاعات مرتبط با فعالیت‌های اتحادیه."
      : "Publishing announcements and information related to union activities.",
    isRTL
      ? "تقویت ارتباط دیجیتالی میان اتحادیه و طلافروشی‌ها."
      : "Strengthening digital communication between the union and jewelry businesses.",
    isRTL
      ? "فراهم‌سازی دسترسی آسان‌تر به اطلاعات معتبر بازار طلا."
      : "Making trusted gold market information more accessible.",
  ];

  return (
    <div className="overflow-hidden">
      {/* Hero */}
      <section className="relative isolate border-b border-white/5">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -right-40 -top-20 h-[450px] w-[450px] rounded-full bg-[#c9a45c]/10 blur-[140px]" />
          <div className="absolute -bottom-40 -left-40 h-[400px] w-[400px] rounded-full bg-[#c9a45c]/5 blur-[120px]" />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#080b0a]" />
        </div>

        <div className="mx-auto max-w-7xl px-5 py-28 text-center lg:px-8 lg:py-36">
          <div className="mx-auto mb-8 inline-flex items-center gap-3 rounded-full border border-[#c9a45c]/20 bg-[#c9a45c]/5 px-5 py-2">
            <span className="h-2 w-2 rounded-full bg-[#d8b56d]" />
            <span className="text-xs font-medium tracking-wide text-[#d8b56d]">
              {isRTL ? "درباره اتحادیه" : "ABOUT THE UNION"}
            </span>
          </div>

          <h1 className="mx-auto max-w-4xl text-4xl font-bold leading-[1.7] tracking-tight text-white sm:text-5xl lg:text-6xl">
            {isRTL ? (
              <>
                یک مرجع برای
                <span className="block text-[#d8b56d]">
                  اطلاعات معتبر بازار طلا
                </span>
              </>
            ) : (
              <>
                One Authority for
                <span className="block text-[#d8b56d]">
                  Trusted Gold Market Information
                </span>
              </>
            )}
          </h1>

          <p className="mx-auto mt-7 max-w-2xl text-sm leading-9 text-gray-400 sm:text-base">
            {isRTL
              ? "اتحادیه زرگران افغانستان؛ بستری برای اطلاع‌رسانی، شفافیت در نرخ طلا و تقویت ارتباط دیجیتالی میان اتحادیه و فعالان بازار زرگری."
              : "The Afghan Gold & Jewelry Union: a platform focused on information sharing, gold rate transparency, and stronger digital connections with jewelry market participants."}
          </p>

          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link
              href={`/${locale}/rates`}
              className="rounded-xl bg-[#c9a45c] px-7 py-3.5 text-sm font-bold text-[#10120e] transition hover:bg-[#e0c17e]"
            >
              {isRTL ? "مشاهده نرخ طلا" : "View Gold Rates"}
            </Link>

            <Link
              href={`/${locale}/announcements`}
              className="rounded-xl border border-white/15 px-7 py-3.5 text-sm font-semibold text-white transition hover:border-[#c9a45c]/50 hover:text-[#d8b56d]"
            >
              {isRTL ? "اطلاعیه‌های اتحادیه" : "Union Announcements"}
            </Link>
          </div>
        </div>
      </section>

      {/* Introduction */}
      <section className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-24 lg:grid-cols-2 lg:px-8">
        <div className={isRTL ? "text-right" : "text-left"}>
          <p className="mb-4 text-xs font-semibold tracking-[0.25em] text-[#c9a45c]">
            {isRTL ? "معرفی اتحادیه" : "WHO WE ARE"}
          </p>

          <h2 className="text-3xl font-bold leading-relaxed text-white sm:text-4xl">
            {isRTL
              ? "به‌سوی بازاری شفاف‌تر و ارتباطی مؤثرتر"
              : "Towards a More Transparent and Connected Market"}
          </h2>

          <p className="mt-6 text-sm leading-9 text-gray-400">
            {isRTL
              ? "اتحادیه زرگران افغانستان در این پلتفرم دیجیتالی به‌عنوان یک مرجع اطلاع‌رسانی معرفی می‌شود که هدف آن فراهم‌سازی دسترسی آسان به نرخ‌های منتشرشده طلا، اطلاعیه‌ها و اطلاعات مرتبط با بازار زرگری است."
              : "This digital platform presents the Afghan Gold & Jewelry Union as an information hub designed to make published gold rates, announcements, and relevant jewelry market information easier to access."}
          </p>

          <p className="mt-4 text-sm leading-9 text-gray-400">
            {isRTL
              ? "این بستر با استفاده از فناوری‌های دیجیتالی، زمینه ارتباط بهتر میان اتحادیه و طلافروشی‌ها را فراهم می‌سازد."
              : "Through digital technologies, the platform aims to support better communication between the union and jewelry businesses."}
          </p>
        </div>

        <div className="relative">
          <div className="absolute inset-8 rounded-full bg-[#c9a45c]/10 blur-[80px]" />

          <div className="relative rounded-[28px] border border-[#c9a45c]/20 bg-gradient-to-br from-[#202019] via-[#11140f] to-[#090c0a] p-8 sm:p-12">
            <div className="flex items-center justify-between border-b border-white/10 pb-6">
              <div>
                <p className="text-xs text-gray-500">
                  {isRTL
                    ? "اتحادیه زرگران افغانستان"
                    : "Afghan Gold & Jewelry Union"}
                </p>
                <h3 className="mt-2 text-lg font-semibold text-white">
                  {isRTL ? "شفافیت و اعتبار" : "Trust & Transparency"}
                </h3>
              </div>

              <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#c9a45c]/30 bg-[#c9a45c]/10 text-2xl text-[#d8b56d]">
                ✦
              </span>
            </div>

            <div className="py-12 text-center">
              <div className="mx-auto flex h-36 w-36 items-center justify-center rounded-full border border-[#c9a45c]/30 bg-gradient-to-br from-[#c9a45c]/15 to-transparent shadow-[0_0_70px_rgba(201,164,92,0.08)]">
                <span className="text-7xl text-[#d8b56d]">✧</span>
              </div>

              <h3 className="mt-8 text-2xl font-bold text-white">
                {isRTL ? "بازار طلای افغانستان" : "Afghanistan Gold Market"}
              </h3>

              <p className="mt-3 text-sm text-gray-500">
                {isRTL
                  ? "اطلاعات معتبر، دسترسی آسان"
                  : "Trusted Information, Easy Access"}
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-black/20 p-5">
              <p className="text-sm leading-8 text-gray-300">
                {isRTL
                  ? "یک بستر دیجیتالی برای دسترسی به نرخ‌های رسمی و اطلاعیه‌های اتحادیه."
                  : "A digital platform for accessing official rates and union announcements."}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="border-y border-white/5 bg-[#0c100e] py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="mb-14 text-center">
            <p className="mb-4 text-xs font-semibold tracking-[0.25em] text-[#c9a45c]">
              {isRTL ? "مسیر و اهداف" : "OUR DIRECTION"}
            </p>

            <h2 className="text-3xl font-bold text-white sm:text-4xl">
              {isRTL ? "مأموریت و چشم‌انداز" : "Mission & Vision"}
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <article className="rounded-2xl border border-[#c9a45c]/20 bg-gradient-to-br from-[#1b1b13] to-[#0b0e0c] p-8 sm:p-10">
              <div className="mb-7 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#c9a45c]/30 bg-[#c9a45c]/10 text-2xl text-[#d8b56d]">
                ◎
              </div>

              <h3 className="text-2xl font-bold text-white">
                {isRTL ? "مأموریت ما" : "Our Mission"}
              </h3>

              <p className="mt-5 text-sm leading-9 text-gray-400">
                {isRTL
                  ? "فراهم‌سازی یک بستر قابل دسترس برای نشر اطلاعات، نمایش نرخ‌های منتشرشده طلا و تقویت ارتباط میان اتحادیه و طلافروشی‌ها."
                  : "To provide an accessible platform for sharing information, displaying published gold rates, and strengthening communication between the union and jewelry businesses."}
              </p>
            </article>

            <article className="rounded-2xl border border-white/10 bg-gradient-to-br from-[#171a16] to-[#0b0e0c] p-8 sm:p-10">
              <div className="mb-7 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#c9a45c]/30 bg-[#c9a45c]/10 text-2xl text-[#d8b56d]">
                ✧
              </div>

              <h3 className="text-2xl font-bold text-white">
                {isRTL ? "چشم‌انداز ما" : "Our Vision"}
              </h3>

              <p className="mt-5 text-sm leading-9 text-gray-400">
                {isRTL
                  ? "کمک به شکل‌گیری یک محیط دیجیتالی منظم‌تر که در آن دسترسی به اطلاعات بازار طلا آسان‌تر و ارتباط میان فعالان این حوزه مؤثرتر باشد."
                  : "To contribute to a more organized digital environment where gold market information is easier to access and communication among industry participants is more effective."}
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
        <div className="mb-14 text-center">
          <p className="mb-4 text-xs font-semibold tracking-[0.25em] text-[#c9a45c]">
            {isRTL ? "اصول کاری" : "OUR PRINCIPLES"}
          </p>

          <h2 className="text-3xl font-bold text-white sm:text-4xl">
            {isRTL ? "ارزش‌های اساسی" : "Core Values"}
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-8 text-gray-400">
            {isRTL
              ? "اصولی که می‌توانند راهنمای توسعه خدمات و ارتباطات دیجیتالی اتحادیه باشند."
              : "Principles that can guide the development of the union's digital services and communication."}
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((value) => (
            <article
              key={value.title}
              className="group rounded-2xl border border-white/10 bg-gradient-to-br from-[#171a16] to-[#0b0e0c] p-7 transition duration-300 hover:-translate-y-1 hover:border-[#c9a45c]/50"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#c9a45c]/25 bg-[#c9a45c]/10 text-2xl text-[#d8b56d] transition group-hover:bg-[#c9a45c]/20">
                {value.icon}
              </div>

              <h3 className="mt-7 text-lg font-bold text-white">
                {value.title}
              </h3>

              <p className="mt-4 text-sm leading-8 text-gray-400">
                {value.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Responsibilities */}
      <section className="border-y border-white/5 bg-[#0c100e] py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 lg:grid-cols-2 lg:px-8">
          <div className={isRTL ? "text-right" : "text-left"}>
            <p className="mb-4 text-xs font-semibold tracking-[0.25em] text-[#c9a45c]">
              {isRTL ? "حوزه‌های فعالیت" : "AREAS OF FOCUS"}
            </p>

            <h2 className="text-3xl font-bold leading-relaxed text-white sm:text-4xl">
              {isRTL
                ? "نقش‌ها و مسئولیت‌های دیجیتالی"
                : "Digital Roles & Responsibilities"}
            </h2>

            <p className="mt-5 text-sm leading-9 text-gray-400">
              {isRTL
                ? "این پلتفرم برای پشتیبانی از اطلاع‌رسانی و دسترسی بهتر به اطلاعات مرتبط با بازار زرگری طراحی شده است."
                : "This platform is designed to support communication and improve access to information related to the jewelry market."}
            </p>
          </div>

          <div className="space-y-4">
            {responsibilities.map((item, index) => (
              <div
                key={index}
                className="flex items-start gap-4 rounded-xl border border-white/10 bg-[#111511] p-5"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#c9a45c]/10 text-sm font-bold text-[#d8b56d]">
                  0{index + 1}
                </span>

                <p className="pt-1 text-sm leading-8 text-gray-300">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Digital Infrastructure */}
      <section className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
        <div className="relative overflow-hidden rounded-[28px] border border-[#c9a45c]/20 bg-gradient-to-br from-[#1b1b13] to-[#0c100e] p-8 sm:p-12 lg:p-16">
          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#c9a45c]/10 blur-[90px]" />

          <div className="relative grid items-center gap-12 lg:grid-cols-2">
            <div>
              <p className="mb-4 text-xs font-semibold tracking-[0.25em] text-[#c9a45c]">
                {isRTL ? "زیرساخت دیجیتالی" : "DIGITAL INFRASTRUCTURE"}
              </p>

              <h2 className="text-3xl font-bold leading-relaxed text-white sm:text-4xl">
                {isRTL
                  ? "ارتباط هوشمند میان اتحادیه و طلافروشی‌ها"
                  : "Smart Connectivity Between the Union and Jewelry Stores"}
              </h2>

              <p className="mt-5 text-sm leading-9 text-gray-400">
                {isRTL
                  ? "با استفاده از زیرساخت دیجیتالی و API اتحادیه، وب‌سایت‌های طلافروشی می‌توانند نرخ‌های منتشرشده را مستقیماً دریافت و نمایش دهند."
                  : "Through the union's digital infrastructure and API, jewelry store websites can retrieve and display published gold rates directly."}
              </p>

              <Link
                href={`/${locale}/api-docs`}
                className="mt-8 inline-flex rounded-xl bg-[#c9a45c] px-7 py-3.5 text-sm font-bold text-[#10120e] transition hover:bg-[#e0c17e]"
              >
                {isRTL ? "مشاهده مستندات API" : "Explore API Documentation"}
              </Link>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#080b0a] p-6 shadow-2xl">
              <div className="flex items-center gap-2 border-b border-white/10 pb-4">
                <span className="h-2.5 w-2.5 rounded-full bg-red-400/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-yellow-400/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-green-400/70" />
                <span className="ms-3 text-xs text-gray-500">
                  Union Gold Rates API
                </span>
              </div>

              <div className="overflow-x-auto py-6 font-mono text-xs leading-8 sm:text-sm">
                <p className="text-gray-500">{"// Official published rates"}</p>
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

      {/* Final CTA */}
      <section className="border-t border-white/5 bg-[#0c100e] py-20">
        <div className="mx-auto max-w-4xl px-5 text-center">
          <p className="mb-4 text-xs font-semibold tracking-[0.25em] text-[#c9a45c]">
            {isRTL ? "همراه با تحول دیجیتالی" : "JOIN THE DIGITAL JOURNEY"}
          </p>

          <h2 className="text-3xl font-bold leading-relaxed text-white sm:text-4xl">
            {isRTL
              ? "اطلاعات معتبر، بازاری آگاه‌تر"
              : "Trusted Information, A More Informed Market"}
          </h2>

          <p className="mt-5 text-sm leading-9 text-gray-400">
            {isRTL
              ? "برای دریافت آخرین نرخ‌های طلا و اطلاعیه‌های اتحادیه، از بخش‌های مختلف این پلتفرم دیدن کنید."
              : "Explore the platform to access the latest gold rates and official union announcements."}
          </p>

          <div className="mt-9 flex flex-wrap justify-center gap-4">
            <Link
              href={`/${locale}/rates`}
              className="rounded-xl bg-[#c9a45c] px-7 py-3.5 text-sm font-bold text-[#10120e] transition hover:bg-[#e0c17e]"
            >
              {isRTL ? "نرخ طلا" : "Gold Rates"}
            </Link>

            <Link
              href={`/${locale}/announcements`}
              className="rounded-xl border border-white/15 px-7 py-3.5 text-sm font-semibold text-white transition hover:border-[#c9a45c]/50 hover:text-[#d8b56d]"
            >
              {isRTL ? "اعلامیه‌ها" : "Announcements"}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
