
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Download,
  Store,
  Users,
  Megaphone,
  CheckCircle2,
  Filter,
  RefreshCw,
} from "lucide-react";

import { useLocale, useTranslations } from "next-intl";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

type ReportPeriod = "3months" | "6months" | "12months";

interface ReportStats {
  totalStores: number;
  activeStores: number;
  inactiveStores: number;
  totalUsers: number;
  activeUsers: number;
  inactiveUsers: number;
  totalAnnouncements: number;
  publishedAnnouncements: number;
  draftAnnouncements: number;
}

interface MonthlyGrowth {
  month: string;
  stores: number;
  users: number;
  announcements: number;
}

interface StoreStatus {
  status: "ACTIVE" | "INACTIVE";
  value: number;
}

interface RateHistory {
  id: string;
  publishedAt: string;
  note: string | null;
  rates: {
    karat: string;
    pricePerGram: number;
    currency: string;
  }[];
}

interface ReportsData {
  period: ReportPeriod;
  stats: ReportStats;
  monthlyGrowth: MonthlyGrowth[];
  storeStatus: StoreStatus[];
  announcementStats: {
    total: number;
    published: number;
    draft: number;
  };
  rateHistory: RateHistory[];
  previousPeriod: {
    stores: number;
    users: number;
    announcements: number;
  };
  generatedAt: string;
}

interface ReportsResponse {
  success: boolean;
  data?: ReportsData;
  message?: string;
}

const COLORS = ["#16a34a", "#dc2626"];

function formatNumber(value: number, locale: string) {
  return new Intl.NumberFormat(
    locale === "fa" ? "fa-AF" : "en-US"
  ).format(value);
}

function formatDate(value: string, locale: string) {
  return new Intl.DateTimeFormat(
    locale === "fa" ? "fa-AF" : "en-US",
    {
      year: "numeric",
      month: "short",
      day: "numeric",
    }
  ).format(new Date(value));
}


export default function ReportsPage() {
  const t = useTranslations("Reports");
  const locale = useLocale();

  const isRTL = locale === "fa";

  const [period, setPeriod] = useState<ReportPeriod>("6months");

  const [data, setData] = useState<ReportsData | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState(false);

  // Fetch reports
  const fetchReports = useCallback(async () => {
    try {
      setLoading(true);
      setError(false);

      const response = await fetch(
        `/api/admin/reports?period=${period}`,
        {
          method: "GET",
          cache: "no-store",
          headers: {
            Accept: "application/json",
          },
        }
      );

      const result: ReportsResponse = await response.json();

      if (!response.ok || !result.success || !result.data) {
        throw new Error(
          result.message || "Failed to load reports"
        );
      }

      setData(result.data);
    } catch (err) {
      console.error("Reports fetch error:", err);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => {
    let active = true;

    const loadInitialReports = async () => {
      try {
        const response = await fetch(
          `/api/admin/reports?period=${period}`,
          {
            method: "GET",
            cache: "no-store",
            headers: {
              Accept: "application/json",
            },
          }
        );

        const result: ReportsResponse = await response.json();

        if (!response.ok || !result.success || !result.data) {
          throw new Error(result.message || "Failed to load reports");
        }

        if (active) {
          setData(result.data);
          setError(false);
        }
      } catch (err) {
        console.error("Reports fetch error:", err);
        if (active) setError(true);
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadInitialReports();

    return () => {
      active = false;
    };
  }, [period]);

  // Monthly chart data
  const chartData = useMemo(() => {
    if (!data) return [];

    return data.monthlyGrowth.map((item) => ({
      ...item,
      month: new Intl.DateTimeFormat(
        locale === "fa" ? "fa-AF" : "en-US",
        {
          month: "short",
        }
      ).format(new Date(`${item.month}-01T00:00:00`)),
    }));
  }, [data, locale]);

  // Store status chart
  const pieData = useMemo(() => {
    if (!data) return [];

    return data.storeStatus.map((item) => ({
      name:
        item.status === "ACTIVE"
          ? t("active")
          : t("inactive"),
      value: item.value,
    }));
  }, [data, t]);

  // Store percentages
  const activePercentage = useMemo(() => {
    if (!data || data.stats.totalStores === 0) return 0;

    return (
      (data.stats.activeStores / data.stats.totalStores) * 100
    );
  }, [data]);

  const inactivePercentage = useMemo(() => {
    if (!data || data.stats.totalStores === 0) return 0;

    return (
      (data.stats.inactiveStores / data.stats.totalStores) * 100
    );
  }, [data]);

  // Export CSV
  function exportCSV() {
    if (!data) return;

    const rows: (string | number)[][] = [
      [t("report"), t("value")],
      [t("totalStores"), data.stats.totalStores],
      [t("activeStores"), data.stats.activeStores],
      [t("totalUsers"), data.stats.totalUsers],
      [
        t("publishedAnnouncements"),
        data.stats.publishedAnnouncements,
      ],
      [],
      [t("storeStatus"), t("value")],
      [t("active"), data.stats.activeStores],
      [t("inactive"), data.stats.inactiveStores],
      [],
      [
        t("growthChart"),
        t("stores"),
        t("users"),
        t("announcements"),
      ],
      ...data.monthlyGrowth.map((item) => [
        item.month,
        item.stores,
        item.users,
        item.announcements,
      ]),
      [],
      [
        t("rateHistory"),
        t("karat"),
        t("pricePerGram"),
        t("currency"),
        t("publishedAt"),
      ],
      ...data.rateHistory.flatMap((publication) =>
        publication.rates.map((rate) => [
          publication.id,
          rate.karat,
          rate.pricePerGram,
          rate.currency,
          publication.publishedAt,
        ])
      ),
    ];

    const csv = rows
      .map((row) =>
        row
          .map((cell) => {
            const value = String(cell ?? "");
            return `"${value.replace(/"/g, '""')}"`;
          })
          .join(",")
      )
      .join("\r\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = `union-report-${period}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  }

  // Statistics cards
  const reportStats = useMemo(() => {
    if (!data) return [];

    return [
      {
        title: t("totalStores"),
        value: data.stats.totalStores,
        description: t("totalStoresDescription"),
        icon: Store,
        color: "text-[#b58a35]",
        bg: "bg-[#b58a35]/10",
      },
      {
        title: t("totalUsers"),
        value: data.stats.totalUsers,
        description: t("totalUsersDescription"),
        icon: Users,
        color: "text-blue-600",
        bg: "bg-blue-500/10",
      },
      {
        title: t("publishedAnnouncements"),
        value: data.stats.publishedAnnouncements,
        description: t("announcementsDescription"),
        icon: Megaphone,
        color: "text-green-600",
        bg: "bg-green-500/10",
      },
      {
        title: t("activeStores"),
        value: data.stats.activeStores,
        description: t("activeStoresDescription"),
        icon: CheckCircle2,
        color: "text-purple-600",
        bg: "bg-purple-500/10",
      },
    ];
  }, [data, t]);

  // Loading state
  if (loading && !data) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw
            size={30}
            className="animate-spin text-[#b58a35]"
          />

          <p className="text-sm text-[var(--muted)]">
            {t("loading")}
          </p>
        </div>
      </div>
    );
  }

  // Error state
  if (error && !data) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-4">
        <p className="text-sm text-red-500">
          {t("loadError")}
        </p>

        <button
          onClick={fetchReports}
          className="flex items-center gap-2 rounded-xl bg-[#b58a35] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#98712a]"
        >
          <RefreshCw size={16} />
          {t("retry")}
        </button>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="space-y-6">
      {/* Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold">
            {t("title")}
          </h1>

          <p className="mt-2 text-sm text-[var(--muted)]">
            {t("description")}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={fetchReports}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-4 py-3 text-sm font-semibold transition hover:bg-[var(--hover)] disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />
          </button>

          <button
            onClick={exportCSV}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#b58a35] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#98712a]"
          >
            {t("exportCSV")}
            <Download size={18} />
          </button>
        </div>
      </div>

      {/* Refresh error */}
      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/5 p-3 text-sm text-red-500">
          {t("loadError")}
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {reportStats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm text-[var(--muted)]">
                    {item.title}
                  </p>

                  <h2 className="mt-3 text-2xl font-bold">
                    {formatNumber(item.value, locale)}
                  </h2>

                  <p className="mt-2 text-xs text-[var(--muted)]">
                    {item.description}
                  </p>
                </div>

                <div className={`shrink-0 rounded-xl p-3 ${item.bg}`}>
                  <Icon size={23} className={item.color} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Monthly Growth */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold">
              {t("growthChart")}
            </h2>

            <p className="mt-1 text-xs text-[var(--muted)]">
              {t("growthChartDescription")}
            </p>
          </div>

          <div className="relative">
            <Filter
              size={15}
              className={`absolute top-1/2 -translate-y-1/2 text-[var(--muted)] ${
                isRTL ? "right-3" : "left-3"
              }`}
            />

            <select
              value={period}
              onChange={(event) =>
                setPeriod(event.target.value as ReportPeriod)
              }
              className={`rounded-xl border border-[var(--border)] bg-[var(--background)] py-2.5 text-sm outline-none ${
                isRTL ? "pr-9 pl-3" : "pl-9 pr-3"
              }`}
            >
              <option value="3months">
                {t("last3Months")}
              </option>

              <option value="6months">
                {t("last6Months")}
              </option>

              <option value="12months">
                {t("last12Months")}
              </option>
            </select>
          </div>
        </div>

        <div className="h-[320px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{
                top: 10,
                right: 10,
                left: 0,
                bottom: 5,
              }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--border)"
                vertical={false}
              />

              <XAxis
                dataKey="month"
                tick={{
                  fill: "var(--muted)",
                  fontSize: 12,
                }}
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                orientation={isRTL ? "right" : "left"}
                tick={{
                  fill: "var(--muted)",
                  fontSize: 12,
                }}
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
              />

              <Tooltip />

              <Legend />

              <Bar
                dataKey="stores"
                name={t("stores")}
                fill="#b58a35"
                radius={[5, 5, 0, 0]}
              />

              <Bar
                dataKey="users"
                name={t("users")}
                fill="#4779a8"
                radius={[5, 5, 0, 0]}
              />

              <Bar
                dataKey="announcements"
                name={t("announcements")}
                fill="#16a34a"
                radius={[5, 5, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Store Status */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
          <h2 className="font-bold">
            {t("storeStatus")}
          </h2>

          <p className="mt-1 text-xs text-[var(--muted)]">
            {t("storeStatusDescription")}
          </p>

          {data.stats.totalStores === 0 ? (
            <div className="flex h-[260px] items-center justify-center text-sm text-[var(--muted)]">
              {t("noData")}
            </div>
          ) : (
            <div className="mt-5 h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={95}
                    paddingAngle={4}
                  >
                    {pieData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={COLORS[index]}
                      />
                    ))}
                  </Pie>

                  <Tooltip />

                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Summary */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
          <h2 className="font-bold">
            {t("reportSummary")}
          </h2>

          <p className="mt-1 text-xs text-[var(--muted)]">
            {t("reportSummaryDescription")}
          </p>

          <div className="mt-6 space-y-5">
            {[
              {
                label: t("active"),
                value: data.stats.activeStores,
                percentage: activePercentage,
                color: "bg-green-500",
              },
              {
                label: t("inactive"),
                value: data.stats.inactiveStores,
                percentage: inactivePercentage,
                color: "bg-red-500",
              },
            ].map((item) => (
              <div key={item.label}>
                <div className="mb-2 flex items-center justify-between gap-2 text-sm">
                  <span className="font-medium">
                    {item.label}
                  </span>

                  <span className="text-[var(--muted)]">
                    {formatNumber(item.value, locale)} (
                    {item.percentage.toFixed(1)}%)
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-[var(--hover)]">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${item.color}`}
                    style={{
                      width: `${item.percentage}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 rounded-xl bg-[#b58a35]/10 p-4">
            <div className="flex items-center gap-2 text-[#b58a35]">
              <Filter size={18} />

              <span className="text-sm font-semibold">
                {t("reportPeriod")}
              </span>
            </div>

            <p className="mt-2 text-sm text-[var(--muted)]">
              {period === "3months"
                ? t("last3Months")
                : period === "6months"
                  ? t("last6Months")
                  : t("last12Months")}
            </p>

            <p className="mt-2 text-xs text-[var(--muted)]">
              {t("generatedAt")}:{" "}
              {formatDate(data.generatedAt, locale)}
            </p>
          </div>
        </div>
      </div>

      {/* Gold Rate History */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
        <div className="mb-5">
          <h2 className="font-bold">
            {t("rateHistory")}
          </h2>

          <p className="mt-1 text-xs text-[var(--muted)]">
            {t("ratePublication")}:{" "}
            {formatNumber(data.rateHistory.length, locale)}
          </p>
        </div>

        {data.rateHistory.length === 0 ? (
          <p className="py-8 text-center text-sm text-[var(--muted)]">
            {t("noData")}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] text-[var(--muted)]">
                  <th className="px-4 py-3 text-start">
                    {t("publishedAt")}
                  </th>

                  <th className="px-4 py-3 text-start">
                    {t("karat")}
                  </th>

                  <th className="px-4 py-3 text-start">
                    {t("pricePerGram")}
                  </th>

                  <th className="px-4 py-3 text-start">
                    {t("currency")}
                  </th>
                </tr>
              </thead>

              <tbody>
                {data.rateHistory.flatMap((publication) =>
                  publication.rates.map((rate) => (
                    <tr
                      key={`${publication.id}-${rate.karat}`}
                      className="border-b border-[var(--border)] last:border-0"
                    >
                      <td className="px-4 py-3">
                        {formatDate(
                          publication.publishedAt,
                          locale
                        )}
                      </td>

                      <td className="px-4 py-3 font-medium">
                        {rate.karat.replace("KARAT_", "")}K
                      </td>

                      <td className="px-4 py-3 font-semibold">
                        {formatNumber(
                          rate.pricePerGram,
                          locale
                        )}
                      </td>

                      <td className="px-4 py-3">
                        {rate.currency}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Footer */}
      <p className="text-xs text-[var(--muted)]">
        {t("demoNotice")}
      </p>
    </div>
  );
}
