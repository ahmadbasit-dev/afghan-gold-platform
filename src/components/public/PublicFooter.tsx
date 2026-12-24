
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";

async function CurrentYear() {
  await connection();

  return <>{new Date().getFullYear()}</>;
}

interface PublicFooterProps {
  locale: string;
}

export default function PublicFooter({ locale }: PublicFooterProps) {
  const isRTL = locale === "fa";

  return (
    <footer className="border-t border-white/10 bg-[#060807]">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div className="lg:col-span-2">
          <h2 className="text-lg font-bold text-white">
            {isRTL
              ? "اتحادیه زرگران افغانستان"
              : "Afghan Gold & Jewelry Union"}
          </h2>

          <p className="mt-4 max-w-md text-sm leading-7 text-gray-400">
            {isRTL
              ? "مرجع رسمی اطلاع‌رسانی نرخ طلا و نشر اعلامیه‌های اتحادیه زرگران افغانستان."
              : "The official platform for gold rate information and announcements from the Afghan Gold & Jewelry Union."}
          </p>
        </div>

        <div className="flex">
          <div className="flex-1">
            <h3 className="mb-4 font-semibold text-[#d8b56d]">
              {isRTL ? "دسترسی سریع" : "Quick Links"}
            </h3>

            <div className="flex flex-col gap-3 text-sm text-gray-400">
              <Link href={`/${locale}`} className="hover:text-[#d8b56d]">
                {isRTL ? "صفحه اصلی" : "Home"}
              </Link>

              <Link href={`/${locale}/rates`} className="hover:text-[#d8b56d]">
                {isRTL ? "نرخ طلا" : "Gold Rates"}
              </Link>

              <Link
                href={`/${locale}/announcements`}
                className="hover:text-[#d8b56d]"
              >
                {isRTL ? "اعلامیه‌ها" : "Announcements"}
              </Link>
            </div>
          </div>

          <div className="flex-1">
            <h3 className="mb-4 font-semibold text-[#d8b56d]">
              {isRTL ? "خدمات" : "Services"}
            </h3>

            <div className="flex flex-col gap-3 text-sm text-gray-400">
              <Link
                href={`/${locale}/api-docs`}
                className="hover:text-[#d8b56d]"
              >
                {isRTL ? "مستندات API" : "API Documentation"}
              </Link>

              <Link
                href={`/${locale}/about`}
                className="hover:text-[#d8b56d]"
              >
                {isRTL ? "درباره اتحادیه" : "About Union"}
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-5 py-5 text-center text-xs text-gray-500 sm:flex-row sm:text-start lg:px-8">
          <p>
            © <Suspense fallback="2026"><CurrentYear /></Suspense>{" "}
            {isRTL
              ? "اتحادیه زرگران افغانستان"
              : "Afghan Gold & Jewelry Union"}
          </p>

          <p>
            {isRTL ? "تمام حقوق محفوظ است." : "All rights reserved."}
          </p>
        </div>
      </div>
    </footer>
  );
}
