"use client";

import { useLocale } from "next-intl";

export default function ApiDocsPage() {
  const locale = useLocale();
  const isRTL = locale === "fa";

  const responseExample = `{
  "success": true,
  "data": {
    "id": "publication_id",
    "status": "PUBLISHED",
    "publishedAt": "2026-12-24T10:30:00.000Z",
    "note": null,
    "rates": [
      {
        "id": "rate_id",
        "karat": "KARAT_24",
        "purity": "24K",
        "pricePerGram": 7500,
        "currency": "AFN"
      }
    ]
  }
}`;

  const errorExample = `{
  "success": false,
  "message": "No published rates found"
}`;

  const javascriptExample = `async function getLatestGoldRates() {
  try {
    const response = await fetch("/api/rates/latest", {
      method: "GET",
      cache: "no-store",
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message);
    }

    return result.data;
  } catch (error) {
    console.error("Failed to fetch gold rates:", error);
    return null;
  }
}

getLatestGoldRates().then((data) => {
  if (data) {
    console.log(data.rates);
  }
});`;

  const typescriptExample = `interface GoldRate {
  id: string;
  karat: string;
  purity: string;
  pricePerGram: number;
  currency: string;
}

interface LatestRatesResponse {
  success: boolean;
  data?: {
    id: string;
    status: "PUBLISHED";
    publishedAt: string;
    note: string | null;
    rates: GoldRate[];
  };
  message?: string;
}

async function getLatestGoldRates(): Promise<GoldRate[] | null> {
  const response = await fetch("/api/rates/latest", {
    method: "GET",
    cache: "no-store",
  });

  const result: LatestRatesResponse = await response.json();

  if (!response.ok || !result.success || !result.data) {
    throw new Error(result.message || "Failed to fetch rates");
  }

  return result.data.rates;
}`;

  const sections = [
    {
      number: "01",
      title: isRTL ? "فقط خواندن اطلاعات" : "Read-only Access",
      description: isRTL
        ? "این API فقط برای دریافت اطلاعات طراحی شده است. وب‌سایت‌های طلافروشی می‌توانند نرخ‌های منتشرشده را دریافت کنند، اما اجازه ایجاد، ویرایش، حذف یا انتشار نرخ را ندارند."
        : "This API is designed exclusively for reading data. Gold store websites can retrieve published rates but cannot create, update, delete, or publish rates.",
    },
    {
      number: "02",
      title: isRTL ? "آخرین انتشار" : "Latest Publication",
      description: isRTL
        ? "این Endpoint فقط آخرین انتشار رسمی با وضعیت PUBLISHED را دریافت می‌کند. نرخ‌های پیش‌نویس یا انتشارنشده در پاسخ قرار نمی‌گیرند."
        : "This endpoint retrieves only the latest official publication with PUBLISHED status. Draft or unpublished rates are never included.",
    },
    {
      number: "03",
      title: isRTL ? "بدون نیاز به احراز هویت" : "Public Access",
      description: isRTL
        ? "در کد فعلی این Endpoint هیچ بررسی احراز هویت یا مجوز مدیریتی وجود ندارد و برای دریافت عمومی اطلاعات قابل استفاده است."
        : "The current endpoint does not implement authentication or administrative permission checks and is publicly accessible.",
    },
  ];

  return (
    <main
      dir={isRTL ? "rtl" : "ltr"}
      className="min-h-screen bg-[#080b0a] text-white"
    >
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="absolute -top-40 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-[#c9a45c]/10 blur-[120px]" />

        <div className="relative mx-auto max-w-7xl px-5 py-24 lg:px-8">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#c9a45c]/30 bg-[#c9a45c]/10 px-4 py-2 text-xs font-semibold text-[#d8b56d]">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            PUBLIC API DOCUMENTATION
          </div>

          <h1 className="max-w-4xl text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
            {isRTL ? (
              <>
                مستندات رسمی
                <span className="mt-3 block text-[#d8b56d]">
                  رابط برنامه‌نویسی اتحادیه
                </span>
              </>
            ) : (
              <>
                Official API
                <span className="mt-3 block text-[#d8b56d]">Documentation</span>
              </>
            )}
          </h1>

          <p className="mt-7 max-w-2xl text-sm leading-8 text-gray-400 sm:text-base">
            {isRTL
              ? "با استفاده از رابط برنامه‌نویسی عمومی اتحادیه، وب‌سایت‌های طلافروشی می‌توانند آخرین نرخ رسمی منتشرشده طلا را دریافت و در وب‌سایت خود نمایش دهند."
              : "Integrate with the Union Public API to retrieve the latest officially published gold rates and display them on your gold store website."}
          </p>

          <div className="mt-9 flex flex-wrap gap-3">
            <a
              href="#endpoint"
              className="rounded-xl bg-[#c9a45c] px-6 py-3 text-sm font-bold text-[#080b0a] transition hover:bg-[#dfbd78]"
            >
              {isRTL ? "مشاهده Endpoint" : "Explore Endpoint"}
            </a>

            <a
              href="#examples"
              className="rounded-xl border border-white/15 px-6 py-3 text-sm font-semibold text-white transition hover:border-[#c9a45c]/50"
            >
              {isRTL ? "نمونه کدها" : "Code Examples"}
            </a>
          </div>
        </div>
      </section>

      {/* Overview */}
      <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <div className="mb-10">
          <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-[#c9a45c]">
            OVERVIEW
          </p>

          <h2 className="text-3xl font-bold">
            {isRTL ? "درباره Public API" : "About the Public API"}
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {sections.map((section) => (
            <article
              key={section.number}
              className="rounded-2xl border border-white/10 bg-gradient-to-br from-[#171a16] to-[#0b0e0c] p-7 transition hover:border-[#c9a45c]/30"
            >
              <span className="text-sm font-bold text-[#c9a45c]">
                {section.number}
              </span>

              <h3 className="mt-6 text-xl font-bold">{section.title}</h3>

              <p className="mt-4 text-sm leading-8 text-gray-400">
                {section.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Endpoint */}
      <section id="endpoint" className="border-y border-white/10 bg-[#0c100e]">
        <div className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
          <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-[#c9a45c]">
            API ENDPOINT
          </p>

          <h2 className="mb-8 text-3xl font-bold">
            {isRTL ? "دریافت آخرین نرخ طلا" : "Get Latest Gold Rates"}
          </h2>

          <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#101512]">
            <div className="flex flex-wrap items-center gap-4 border-b border-white/10 p-5">
              <span className="rounded-lg bg-emerald-500/15 px-4 py-2 text-sm font-bold text-emerald-400">
                GET
              </span>

              <code className="break-all text-sm text-gray-200">
                /api/rates/latest
              </code>

              <span className="ms-auto rounded-full border border-emerald-500/20 px-3 py-1 text-xs text-emerald-400">
                {isRTL ? "عمومی" : "Public"}
              </span>
            </div>

            <div className="space-y-5 p-6">
              <div>
                <p className="mb-2 text-sm font-semibold text-white">
                  {isRTL ? "توضیحات" : "Description"}
                </p>
                <p className="text-sm leading-8 text-gray-400">
                  {isRTL
                    ? "آخرین نرخ رسمی منتشرشده اتحادیه را همراه با اطلاعات انتشار دریافت می‌کند."
                    : "Returns the latest officially published Union gold rates along with publication information."}
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-white/[0.03] p-4">
                  <p className="text-xs text-gray-500">
                    {isRTL ? "روش درخواست" : "HTTP Method"}
                  </p>
                  <p className="mt-2 font-semibold text-emerald-400">GET</p>
                </div>

                <div className="rounded-xl bg-white/[0.03] p-4">
                  <p className="text-xs text-gray-500">
                    {isRTL ? "احراز هویت" : "Authentication"}
                  </p>
                  <p className="mt-2 font-semibold text-white">
                    {isRTL ? "نیاز نیست" : "Not required"}
                  </p>
                </div>

                <div className="rounded-xl bg-white/[0.03] p-4">
                  <p className="text-xs text-gray-500">
                    {isRTL ? "پارامترهای Query" : "Query Parameters"}
                  </p>
                  <p className="mt-2 font-semibold text-white">
                    {isRTL ? "ندارد" : "None"}
                  </p>
                </div>

                <div className="rounded-xl bg-white/[0.03] p-4">
                  <p className="text-xs text-gray-500">
                    {isRTL ? "نوع پاسخ" : "Response Format"}
                  </p>
                  <p className="mt-2 font-semibold text-white">JSON</p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-7 rounded-xl border border-[#c9a45c]/20 bg-[#c9a45c]/5 p-5">
            <p className="text-sm font-semibold text-[#d8b56d]">
              {isRTL ? "نکته مهم" : "Important Note"}
            </p>
            <p className="mt-2 text-sm leading-7 text-gray-400">
              {isRTL
                ? "این API فقط نرخ آخرین انتشار را ارائه می‌کند. هیچ Endpoint برای ایجاد، ویرایش یا حذف اطلاعات در اختیار وب‌سایت‌های طلافروشی قرار ندارد."
                : "This API provides only the latest publication. No endpoints for creating, editing, or deleting information are available to gold store websites."}
            </p>
          </div>
        </div>
      </section>

      {/* Response */}
      <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-[#c9a45c]">
          RESPONSE
        </p>

        <h2 className="mb-8 text-3xl font-bold">
          {isRTL ? "ساختار پاسخ API" : "API Response Structure"}
        </h2>

        <div className="mb-5 flex flex-wrap items-center gap-3">
          <span className="rounded-lg bg-emerald-500/15 px-3 py-2 text-sm font-bold text-emerald-400">
            200 OK
          </span>
          <span className="text-sm text-gray-400">
            {isRTL
              ? "در صورت موفقیت‌آمیز بودن دریافت نرخ"
              : "When rates are successfully retrieved"}
          </span>
        </div>

        <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#101512]">
          <div className="border-b border-white/10 px-5 py-4 text-sm font-semibold text-gray-300">
            application/json
          </div>

          <pre
            dir="ltr"
            className="overflow-x-auto p-6 text-sm leading-7 text-emerald-300"
          >
            <code>{responseExample}</code>
          </pre>
        </div>

        <p className="mt-4 text-xs leading-7 text-gray-500">
          {isRTL
            ? "مقادیر شناسه، تاریخ، قیمت و واحد پول در این نمونه صرفاً نمایشی هستند و پاسخ واقعی از دیتابیس دریافت می‌شود."
            : "IDs, date, price, and currency values in this example are illustrative. Actual values are returned from the database."}
        </p>

        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {[
            {
              key: "id",
              type: "string",
              description: isRTL ? "شناسه انتشار" : "Publication ID",
            },
            {
              key: "status",
              type: '"PUBLISHED"',
              description: isRTL ? "وضعیت انتشار" : "Publication status",
            },
            {
              key: "publishedAt",
              type: "string | ISO Date",
              description: isRTL ? "زمان انتشار" : "Publication timestamp",
            },
            {
              key: "note",
              type: "string | null",
              description: isRTL ? "یادداشت انتشار" : "Publication note",
            },
            {
              key: "rates",
              type: "array",
              description: isRTL ? "لیست نرخ‌های منتشرشده" : "Published rates",
            },
            {
              key: "pricePerGram",
              type: "number",
              description: isRTL ? "قیمت هر گرام" : "Price per gram",
            },
          ].map((field) => (
            <div
              key={field.key}
              className="flex flex-col gap-2 rounded-xl border border-white/10 bg-white/[0.02] p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <code className="text-sm text-[#d8b56d]">{field.key}</code>
                <p className="mt-2 text-xs text-gray-500">
                  {field.description}
                </p>
              </div>

              <span className="text-xs text-gray-400">{field.type}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Errors */}
      <section className="border-y border-white/10 bg-[#0c100e]">
        <div className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
          <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-[#c9a45c]">
            ERROR HANDLING
          </p>

          <h2 className="mb-8 text-3xl font-bold">
            {isRTL ? "مدیریت خطاها" : "Error Handling"}
          </h2>

          <div className="space-y-4">
            <div className="rounded-xl border border-white/10 bg-[#101512] p-5">
              <div className="mb-3 flex items-center gap-3">
                <span className="rounded-lg bg-amber-500/15 px-3 py-1.5 text-sm font-bold text-amber-400">
                  404
                </span>
                <span className="font-semibold">
                  {isRTL ? "نرخی منتشر نشده است" : "No Published Rates"}
                </span>
              </div>

              <p className="mb-4 text-sm text-gray-400">
                {isRTL
                  ? "هنگامی که هیچ انتشار رسمی موجود نباشد."
                  : "Returned when no published rates are available."}
              </p>

              <pre
                dir="ltr"
                className="overflow-x-auto rounded-xl bg-black/30 p-4 text-xs leading-6 text-amber-300"
              >
                <code>{errorExample}</code>
              </pre>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#101512] p-5">
              <div className="mb-3 flex items-center gap-3">
                <span className="rounded-lg bg-red-500/15 px-3 py-1.5 text-sm font-bold text-red-400">
                  500
                </span>
                <span className="font-semibold">
                  {isRTL ? "خطای سرور" : "Internal Server Error"}
                </span>
              </div>

              <p className="text-sm leading-7 text-gray-400">
                {isRTL
                  ? "در صورت بروز مشکل هنگام دریافت اطلاعات از دیتابیس."
                  : "Returned when an unexpected server or database error occurs."}
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#101512] p-5">
              <div className="mb-3 flex items-center gap-3">
                <span className="rounded-lg bg-gray-500/15 px-3 py-1.5 text-sm font-bold text-gray-300">
                  405
                </span>
                <span className="font-semibold">
                  {isRTL ? "روش درخواست مجاز نیست" : "Method Not Allowed"}
                </span>
              </div>

              <p className="text-sm leading-7 text-gray-400">
                {isRTL
                  ? "این Route فقط متد GET را پیاده‌سازی کرده است. سایر متدها در این Endpoint پشتیبانی نمی‌شوند."
                  : "This route implements only GET. Other HTTP methods are not supported by this endpoint."}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Examples */}
      <section id="examples" className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-[#c9a45c]">
          INTEGRATION
        </p>

        <h2 className="mb-4 text-3xl font-bold">
          {isRTL ? "نمونه اتصال به API" : "API Integration Examples"}
        </h2>

        <p className="mb-10 max-w-2xl text-sm leading-8 text-gray-400">
          {isRTL
            ? "برای دریافت نرخ آخرین انتشار، می‌توانید از Fetch API در JavaScript یا TypeScript استفاده کنید."
            : "Use the Fetch API with JavaScript or TypeScript to retrieve the latest published rates."}
        </p>

        <div className="space-y-8">
          <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#101512]">
            <div className="border-b border-white/10 px-5 py-4 text-sm font-semibold text-[#d8b56d]">
              JavaScript
            </div>

            <pre
              dir="ltr"
              className="overflow-x-auto p-6 text-xs leading-7 text-gray-300 sm:text-sm"
            >
              <code>{javascriptExample}</code>
            </pre>
          </div>

          <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#101512]">
            <div className="border-b border-white/10 px-5 py-4 text-sm font-semibold text-[#d8b56d]">
              TypeScript
            </div>

            <pre
              dir="ltr"
              className="overflow-x-auto p-6 text-xs leading-7 text-gray-300 sm:text-sm"
            >
              <code>{typescriptExample}</code>
            </pre>
          </div>
        </div>
      </section>

      {/* Footer note */}
      <section className="border-t border-white/10 bg-[#0c100e]">
        <div className="mx-auto max-w-7xl px-5 py-14 text-center lg:px-8">
          <div className="mx-auto mb-5 h-px w-20 bg-[#c9a45c]" />

          <h2 className="text-2xl font-bold">
            {isRTL
              ? "اتصال به نرخ رسمی اتحادیه"
              : "Connect to Official Union Rates"}
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-8 text-gray-400">
            {isRTL
              ? "با استفاده از این API، وب‌سایت طلافروشی شما می‌تواند آخرین نرخ رسمی منتشرشده را دریافت کند."
              : "Your gold store website can retrieve the latest officially published rates using this API."}
          </p>

          <p className="mt-8 text-xs text-gray-600">
            {isRTL
              ? "مستندات رابط برنامه‌نویسی عمومی اتحادیه"
              : "Union Public API Documentation"}
          </p>
        </div>
      </section>
    </main>
  );
}
