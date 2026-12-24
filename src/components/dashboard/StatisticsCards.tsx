
"use client";

import { useEffect, useState } from "react";
import { Store, StoreIcon, Activity, Users } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

interface DashboardStats {
  totalStores: number;
  activeStores: number;
  inactiveStores: number;
  totalUsers: number;
}

const statistics = [
  {
    key: "totalStores",
    icon: Store,
    description: "registeredStoresDescription",
  },
  {
    key: "activeStores",
    icon: Activity,
    description: "activeStoresDescription",
  },
  {
    key: "inactiveStores",
    icon: StoreIcon,
    description: "inactiveStoresDescription",
  },
  {
    key: "totalUsers",
    icon: Users,
    description: "totalUsersDescription",
  },
] as const;

export default function StatisticsCards() {
  const t = useTranslations("Dashboard");
  const locale = useLocale();

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const formatter = new Intl.NumberFormat(
    locale === "fa" ? "fa-AF" : "en-US",
  );

  useEffect(() => {
    let isMounted = true;

    async function fetchStatistics() {
      try {
        setLoading(true);
        setError(false);

        const response = await fetch("/api/admin/dashboard", {
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to fetch statistics");
        }

        if (isMounted) {
          setStats(result.data.stats);
        }
      } catch (error) {
        console.error("Dashboard Statistics Error:", error);

        if (isMounted) {
          setError(true);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchStatistics();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section className="mt-8">
      <h2 className="mb-5 text-xl font-bold">
        {t("marketOverview")}
      </h2>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statistics.map((item) => {
          const Icon = item.icon;
          const value = stats?.[item.key];

          return (
            <article
              key={item.key}
              className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#C49A45]/15 text-[#C49A45]">
                  <Icon size={22} />
                </div>

                <span className="text-xs text-[var(--muted)]">
                  {t("statistics")}
                </span>
              </div>

              <h3 className="mt-5 text-sm text-[var(--muted)]">
                {t(item.key)}
              </h3>

              <p className="mt-2 text-3xl font-bold tabular-nums">
                {loading
                  ? "..."
                  : error
                    ? "—"
                    : formatter.format(value ?? 0)}
              </p>

              <p className="mt-2 text-xs text-[var(--muted)]">
                {t(item.description)}
              </p>
            </article>
          );
        })}
      </div>

      {error && (
        <p className="mt-4 text-sm text-red-500">
          {locale === "fa"
            ? "دریافت آمار داشبورد ناموفق بود."
            : "Failed to load dashboard statistics."}
        </p>
      )}
    </section>
  );
}
