"use client";

import { useState, Suspense } from "react";

import {
  Search,
  Bell,
  UserRound,
  LogOut,
  Loader2,
  Menu,
  X,
} from "lucide-react";

import { useTranslations, useLocale } from "next-intl";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "@/i18n/routing";

import ThemeToggle from "@/components/ui/ThemeToggle";
import LanguageToggle from "@/components/ui/LanguageToggle";

interface Props {
  onMenuClick: () => void;
  isMenuOpen: boolean;
}

export default function DashboardHeader({ onMenuClick, isMenuOpen }: Props) {
  const t = useTranslations("Dashboard");
  const locale = useLocale();
  const router = useRouter();

  const isRTL = locale === "fa";
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout() {
    if (isLoggingOut) return;

    try {
      setIsLoggingOut(true);

      await authClient.signOut();

      router.replace("/admin/login");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
      setIsLoggingOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-[var(--border)] bg-[var(--card)]/90 px-6 backdrop-blur-xl max-sm:px-3">
      {/* Mobile Menu */}
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Toggle sidebar"
        aria-expanded={isMenuOpen}
        className="mr-3 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] transition hover:bg-[var(--hover)] lg:hidden"
      >
        {isMenuOpen ? <X size={21} /> : <Menu size={21} />}
      </button>

      {/* Search */}
      <div className="relative w-full max-w-md">
        <Search
          size={18}
          className={`absolute top-1/2 -translate-y-1/2 text-[var(--muted)] ${
            isRTL ? "right-4" : "left-4"
          }`}
        />

        <input
          type="search"
          placeholder={t("search")}
          className={`h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] text-sm outline-none transition focus:border-[#C49A45] ${
            isRTL ? "pr-11 pl-4" : "pl-11 pr-4"
          }`}
        />
      </div>

      {/* Actions */}
      <div className="ml-4 flex shrink-0 items-center gap-3">
        <ThemeToggle />

        <Suspense
          fallback={
            <div className="h-10 w-12 rounded-xl border border-[var(--border)]" />
          }
        >
          <LanguageToggle />
        </Suspense>

        {/* Notifications */}
        <button
          type="button"
          aria-label={t("notifications")}
          className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] transition hover:bg-[var(--hover)]"
        >
          <Bell size={19} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#C49A45]" />
        </button>

        {/* Profile */}
        <div
          className={`hidden items-center gap-3 sm:flex ${
            isRTL ? "border-r pr-4" : "border-l pl-4"
          } border-[var(--border)]`}
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--hover)]">
            <UserRound size={20} />
          </div>

          <div>
            <p className="text-sm font-semibold">{t("administrator")}</p>

            <p className="text-xs text-[var(--muted)]">{t("adminRole")}</p>
          </div>
        </div>

        {/* Logout */}
        <button
          type="button"
          onClick={handleLogout}
          disabled={isLoggingOut}
          title={isRTL ? "خروج از حساب" : "Sign out"}
          className="flex h-10 items-center justify-center gap-2 rounded-xl border border-red-500/20 bg-red-500/5 px-3 text-sm font-medium text-red-500 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoggingOut ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <LogOut size={18} />
          )}

          <span className="hidden sm:inline">
            {isLoggingOut
              ? isRTL
                ? "در حال خروج..."
                : "Signing out..."
              : isRTL
              ? "خروج"
              : "Sign out"}
          </span>
        </button>
      </div>
    </header>
  );
}
