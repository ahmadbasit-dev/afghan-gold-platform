
"use client";

import { useState } from "react";
import Link from "next/link";
import { useLocale } from "next-intl";

export default function PublicHeader() {
  const locale = useLocale();
  const isRTL = locale === "fa";
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    {
      label: isRTL ? "صفحه اصلی" : "Home",
      href: `/${locale}`,
    },
    {
      label: isRTL ? "نرخ طلا" : "Gold Rates",
      href: `/${locale}/rates`,
    },
    {
      label: isRTL ? "اعلامیه‌ها" : "Announcements",
      href: `/${locale}/announcements`,
    },
    {
      label: isRTL ? "مستندات API" : "API Docs",
      href: `/${locale}/api-docs`,
    },
    {
      label: isRTL ? "درباره اتحادیه" : "About Us",
      href: `/${locale}/about`,
    },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#080b0a]/95 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
        {/* Logo */}
        <Link
          href={`/${locale}`}
          className="flex items-center gap-3"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#c9a45c]/40 bg-[#c9a45c]/10">
            <span className="text-2xl text-[#d8b56d]">✦</span>
          </div>

          <div>
            <h1 className="text-sm font-bold text-white sm:text-base">
              {isRTL ? "اتحادیه زرگران افغانستان" : "Afghan Gold & Jewelry Union"}
            </h1>

            <p className="mt-1 text-[10px] tracking-wider text-[#c9a45c] sm:text-xs">
              {isRTL ? "مرجع رسمی نرخ طلا" : "OFFICIAL GOLD RATE AUTHORITY"}
            </p>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-7 lg:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm text-gray-300 transition-colors hover:text-[#d8b56d]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Actions */}
        <div className="hidden items-center gap-3 lg:flex">
          <Link
            href={`/${locale === "fa" ? "en" : "fa"}`}
            className="rounded-lg border border-white/10 px-3 py-2 text-sm text-gray-300 transition hover:border-[#c9a45c]/50 hover:text-[#d8b56d]"
          >
            {locale === "fa" ? "EN" : "دری"}
          </Link>

          <Link
            href={`/${locale}/api-docs`}
            className="rounded-lg bg-[#c9a45c] px-4 py-2.5 text-sm font-semibold text-[#11130f] transition hover:bg-[#dfbf7b]"
          >
            {isRTL ? "اتصال فروشگاه" : "Connect Store"}
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={isRTL ? "باز کردن منو" : "Toggle menu"}
          aria-expanded={menuOpen}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-xl text-[#d8b56d] lg:hidden"
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </div>

      {/* Mobile Navigation */}
      {menuOpen && (
        <nav className="border-t border-white/10 bg-[#0c100e] px-5 py-4 lg:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-lg px-4 py-3 text-sm text-gray-300 transition hover:bg-white/5 hover:text-[#d8b56d]"
              >
                {item.label}
              </Link>
            ))}

            <div className="my-2 border-t border-white/10" />

            <Link
              href={`/${locale === "fa" ? "en" : "fa"}`}
              onClick={() => setMenuOpen(false)}
              className="px-4 py-3 text-sm text-[#d8b56d]"
            >
              {locale === "fa" ? "English" : "دری"}
            </Link>

            <Link
              href={`/${locale}/api-docs`}
              onClick={() => setMenuOpen(false)}
              className="mt-2 rounded-lg bg-[#c9a45c] px-4 py-3 text-center text-sm font-semibold text-[#11130f]"
            >
              {isRTL ? "اتصال فروشگاه" : "Connect Store"}
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
