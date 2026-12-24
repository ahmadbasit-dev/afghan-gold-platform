"use client";

import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/i18n/routing";

export default function LanguageToggle() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  const nextLocale = locale === "fa" ? "en" : "fa";

  function changeLanguage() {
    router.replace(pathname, {
      locale: nextLocale,
    });
  }

  return (
    <button
      onClick={changeLanguage}
      className="h-10 rounded-xl border border-[var(--border)] px-3 text-sm font-semibold transition hover:bg-[var(--hover)]"
    >
      {locale === "fa" ? "EN" : "دری"}
    </button>
  );
}
