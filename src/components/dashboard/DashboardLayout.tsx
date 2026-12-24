"use client";

import { useState, Suspense } from "react";
import type { ReactNode } from "react";
import { useLocale } from "next-intl";

import DashboardSidebar from "./DashboardSidebar";
import DashboardHeader from "./DashboardHeader";

interface Props {
  children: ReactNode;
}

export default function DashboardLayout({ children }: Props) {
  const locale = useLocale();
  const isRTL = locale === "fa";

  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <div
      className="min-h-screen bg-[var(--background)] text-[var(--foreground)]"
      dir={isRTL ? "rtl" : "ltr"}
    >
      {/* Desktop Sidebar */}
      <Suspense
        fallback={
          <div className="fixed left-0 top-0 z-40 hidden h-screen w-64 bg-[var(--card)] lg:block" />
        }
      >
        <DashboardSidebar />
      </Suspense>

      {/* Mobile Sidebar Layer */}
      {isMenuOpen && (
        <div className="fixed inset-0 z-[999] lg:hidden">
          {/* Overlay */}
          <button
            type="button"
            aria-label="Close sidebar"
            onClick={() => setIsMenuOpen(false)}
            className="absolute inset-0 z-0 h-full w-full bg-black/50"
          />

          {/* Sidebar */}
          <Suspense
            fallback={
              <div className="absolute right-0 top-0 z-10 h-screen w-64 bg-[var(--card)]" />
            }
          >
            <DashboardSidebar mobile />
          </Suspense>
        </div>
      )}

      <div className={isRTL ? "lg:mr-64" : "lg:ml-64"}>
        <DashboardHeader
          onMenuClick={() => setIsMenuOpen((prev) => !prev)}
          isMenuOpen={isMenuOpen}
        />

        <main className="p-6 max-sm:p-4">{children}</main>
      </div>
    </div>
  );
}
