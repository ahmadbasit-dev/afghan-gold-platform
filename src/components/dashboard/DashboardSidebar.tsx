"use client";

import {
  LayoutDashboard,
  Coins,
  Store,
  Megaphone,
  BarChart3,
  Settings,
  ShieldCheck,
} from "lucide-react";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/routing";
import { useLocale } from "next-intl";

const navigation = [
  { key: "overview", href: "/admin", icon: LayoutDashboard },
  { key: "goldRates", href: "/admin/gold-rates", icon: Coins },
  { key: "stores", href: "/admin/stores", icon: Store },
  { key: "announcements", href: "/admin/announcements", icon: Megaphone },
  { key: "reports", href: "/admin/reports", icon: BarChart3 },
  { key: "settings", href: "/admin/settings", icon: Settings },
];

export default function DashboardSidebar({
  mobile = false,
}: {
  mobile?: boolean;
}) {
  const t = useTranslations("Dashboard");
  const pathname = usePathname();
  const locale = useLocale();
  const isRTL = locale === "fa";

  return (
    <aside
      className={`${
        mobile
          ? "absolute top-0 z-10 h-screen w-64"
          : "fixed top-0 z-40 h-screen w-64 max-lg:hidden"
      } flex flex-col bg-[var(--card)] p-5 ${
        isRTL ? "right-0 border-l" : "left-0 border-r"
      } border-[var(--border)]`}
    >
      {/* Logo */}
      <div className="mb-10 flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#C49A45] text-black">
          <Coins size={26} />
        </div>

        <div>
          <h1 className="font-bold text-[var(--foreground)]">
            {t("unionName")}
          </h1>

          <p className="text-xs text-[var(--muted)]">{t("country")}</p>
        </div>
      </div>

      {/* Navigation */}
      <p className="mb-3 text-xs font-semibold text-[var(--muted)]">
        {t("menu")}
      </p>

      <nav className="flex flex-col gap-2">
        {navigation.map((item) => {
          const Icon = item.icon;

          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.key}
              href={item.href}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
                isActive
                  ? "bg-[#C49A45] font-semibold text-black"
                  : "text-[var(--muted)] hover:bg-[var(--hover)] hover:text-[var(--foreground)]"
              }`}
            >
              <Icon size={19} />
              <span>{t(item.key)}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="mt-auto rounded-xl border border-[var(--border)] p-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="text-[#C49A45]" size={20} />

          <span className="text-sm font-semibold">{t("systemManagement")}</span>
        </div>

        <p className="mt-2 text-xs text-[var(--muted)]">{t("demoVersion")}</p>
      </div>
    </aside>
  );
}
