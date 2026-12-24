
"use client";

import { useEffect, useState } from "react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import { useLocale, useTranslations } from "next-intl";

interface RateHistoryItem {
  id: string;
  publishedAt: string;
  rates: {
    karat: string;
    purity: string;
    pricePerGram: number;
    currency: string;
  }[];
}

interface ChartItem {
  day: string;
  price: number;
  fullDate: string;
}

interface DashboardApiResponse {
  success: boolean;
  data?: {
    rateHistory: RateHistoryItem[];
  };
}

export default function GoldPriceChart() {
  const t = useTranslations("Dashboard");
  const locale = useLocale();

  const [chartData, setChartData] = useState<ChartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const formatter = new Intl.NumberFormat(
    locale === "fa" ? "fa-AF" : "en-US"
  );

  useEffect(() => {
    let active = true;

    async function fetchChartData() {
      try {
        const response = await fetch("/api/admin/dashboard", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Failed to fetch chart data");
        }

        const result: DashboardApiResponse = await response.json();

        if (!result.success || !result.data) {
          throw new Error("Invalid dashboard response");
        }

        const dateFormatter = new Intl.DateTimeFormat(
          locale === "fa" ? "fa-AF" : "en-US",
          { month: "short", day: "numeric" }
        );

        const publications = result.data.rateHistory ?? [];

        const formattedData: ChartItem[] = publications
          .slice()
          .reverse()
          .map((publication) => {
            const rate24K = publication.rates.find(
              (rate) => rate.karat === "KARAT_24"
            );

            if (!rate24K) return null;

            const date = new Date(publication.publishedAt);

            if (Number.isNaN(date.getTime())) return null;

            return {
              day: dateFormatter.format(date),
              price: Number(rate24K.pricePerGram),
              fullDate: date.toLocaleDateString(
                locale === "fa" ? "fa-AF" : "en-US"
              ),
            };
          })
          .filter((item): item is ChartItem => item !== null);

        if (active) {
          setChartData(formattedData);
          setError(false);
        }
      } catch (error) {
        console.error("Gold price chart error:", error);
        if (active) setError(true);
      } finally {
        if (active) setLoading(false);
      }
    }

    void fetchChartData();

    const handleRatesUpdated = () => {
      void fetchChartData();
    };

    window.addEventListener("gold-rates-updated", handleRatesUpdated);

    return () => {
      active = false;
      window.removeEventListener("gold-rates-updated", handleRatesUpdated);
    };
  }, [locale]);

  return (
    <section className="mt-8 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">
            {t("rateHistory")}
          </h2>

          <p className="mt-1 text-sm text-[var(--muted)]">
            {t("chartDescription")}
          </p>
        </div>

        <span className="rounded-lg bg-[#C49A45]/10 px-3 py-2 text-xs font-semibold text-[#C49A45]">
          {t("last10Days")}
        </span>
      </div>

      <div className="h-[300px] w-full" dir="ltr">
        {loading ? (
          <div className="flex h-full items-center justify-center text-sm text-[var(--muted)]">
            {locale === "fa" ? "در حال دریافت اطلاعات..." : "Loading chart data..."}
          </div>
        ) : error ? (
          <div className="flex h-full items-center justify-center text-sm text-red-500">
            {locale === "fa"
              ? "دریافت اطلاعات نمودار ناموفق بود."
              : "Failed to load chart data."}
          </div>
        ) : chartData.length === 0 ? (
          <div className="flex h-full items-center justify-center text-sm text-[var(--muted)]">
            {locale === "fa"
              ? "هنوز تاریخچه‌ای برای نمایش وجود ندارد."
              : "No rate history available yet."}
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={chartData}
              margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient
                  id="goldGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="#C49A45" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#C49A45" stopOpacity={0} />
                </linearGradient>
              </defs>

              <CartesianGrid
                stroke="var(--border)"
                strokeDasharray="4 4"
                vertical={false}
              />

              <XAxis
                dataKey="day"
                tick={{ fill: "var(--muted)", fontSize: 12 }}
                tickLine={false}
                axisLine={false}
              />

              <YAxis
                orientation="left"
                tick={{ fill: "var(--muted)", fontSize: 12 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => formatter.format(value)}
                width={75}
              />

              <Tooltip
                contentStyle={{
                  background: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: "12px",
                  color: "var(--foreground)",
                }}
                formatter={(value) => [
                  `${formatter.format(Number(value))} ${t("afn")}`,
                  t("goldPrice"),
                ]}
                labelFormatter={(label, payload) =>
                  payload?.[0]?.payload?.fullDate ?? label
                }
              />

              <Area
                type="monotone"
                dataKey="price"
                stroke="#C49A45"
                strokeWidth={3}
                fill="url(#goldGradient)"
                activeDot={{ r: 6, fill: "#C49A45" }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </section>
  );
}
