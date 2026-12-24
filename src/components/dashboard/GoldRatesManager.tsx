"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CheckCircle2, History } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import GoldRateCards, { type GoldRate } from "./GoldRateCards";
import PublishGoldRateForm from "./PublishGoldRateForm";

type Purity = "24K" | "22K" | "21K" | "18K";

interface ApiRate {
  purity: Purity;
  pricePerGram: number;
  currency: string;
}

interface ApiPublication {
  id: string;
  note: string | null;
  publishedAt: string;
  rates: ApiRate[];
}

interface DashboardResponse {
  success: boolean;
  message?: string;
  data: {
    latestRates: ApiRate[];
    rateHistory: ApiPublication[];
  };
}

interface RateHistory {
  id: string;
  date: Date;
  rates: Record<Purity, number>;
  publisher: string;
}

const rateColors: Record<Purity, string> = {
  "24K": "from-amber-400 to-yellow-600",
  "22K": "from-yellow-400 to-amber-600",
  "21K": "from-orange-300 to-amber-600",
  "18K": "from-yellow-500 to-orange-500",
};

const purities: Purity[] = ["24K", "22K", "21K", "18K"];

function mapHistory(publications: ApiPublication[]): RateHistory[] {
  return publications.map((publication) => {
    const rates = {} as Record<Purity, number>;

    for (const rate of publication.rates) {
      rates[rate.purity] = rate.pricePerGram;
    }

    return {
      id: publication.id,
      date: new Date(publication.publishedAt),
      rates,
      publisher: "—",
    };
  });
}

export default function GoldRatesManager() {
  const t = useTranslations("Dashboard");
  const locale = useLocale();

  const [rates, setRates] = useState<GoldRate[]>([]);
  const [history, setHistory] = useState<RateHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [publishing, setPublishing] = useState(false);
  const [published, setPublished] = useState(false);
  const [error, setError] = useState("");
  const [publishError, setPublishError] = useState("");

  const numberFormatter = new Intl.NumberFormat(
    locale === "fa" ? "fa-AF" : "en-US"
  );

  const dateFormatter = new Intl.DateTimeFormat(
    locale === "fa" ? "fa-AF" : "en-US",
    {
      dateStyle: "medium",
      timeStyle: "short",
    }
  );

  const fetchDashboard = useCallback(async () => {
    const response = await fetch("/api/admin/dashboard", {
      cache: "no-store",
    });

    const result: DashboardResponse = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Failed to fetch dashboard data");
    }

    const publications = result.data.rateHistory ?? [];
    const latestRates = result.data.latestRates ?? [];

    const previousRates = publications[1]?.rates ?? [];

    const nextRates: GoldRate[] = latestRates.map((rate) => {
      const previousRate = previousRates.find(
        (item) => item.purity === rate.purity
      );

      const change = previousRate
        ? ((rate.pricePerGram - previousRate.pricePerGram) /
            previousRate.pricePerGram) *
          100
        : 0;

      return {
        purity: rate.purity,
        price: rate.pricePerGram,
        change,
        color: rateColors[rate.purity],
      };
    });

    setRates(nextRates);
    setHistory(mapHistory(publications));
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      try {
        setLoading(true);
        setError("");

        await fetchDashboard();
      } catch (err) {
        console.error("Gold Rates Dashboard Error:", err);

        if (isMounted) {
          setError(
            locale === "fa"
              ? "دریافت نرخ‌های طلا ناموفق بود."
              : "Failed to load gold rates."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadData();

    return () => {
      isMounted = false;
    };
  }, [fetchDashboard, locale]);

  const initialPrices = useMemo(() => {
    return {
      "24K": String(rates.find((rate) => rate.purity === "24K")?.price ?? ""),
      "22K": String(rates.find((rate) => rate.purity === "22K")?.price ?? ""),
      "21K": String(rates.find((rate) => rate.purity === "21K")?.price ?? ""),
      "18K": String(rates.find((rate) => rate.purity === "18K")?.price ?? ""),
    };
  }, [rates]);

  async function publishNewRates(prices: Record<string, number>) {
    try {
      setPublishing(true);
      setPublishError("");
      setPublished(false);

      const response = await fetch("/api/rates/publications", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          note: null,
          rates: purities.map((purity) => ({
            karat: `KARAT_${purity.replace("K", "")}`,
            pricePerGram: prices[purity],
          })),
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to publish gold rates");
      }

      await fetchDashboard();

      setPublished(true);
    } catch (err) {
      console.error("Publish Gold Rates Error:", err);

      setPublishError(
        err instanceof Error
          ? err.message
          : locale === "fa"
          ? "انتشار نرخ‌های طلا ناموفق بود."
          : "Failed to publish gold rates."
      );
    } finally {
      setPublishing(false);
    }
  }

  return (
    <>
      {loading ? (
        <div className="mt-8 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-8 text-center text-sm text-[var(--muted)]">
          {locale === "fa"
            ? "در حال دریافت نرخ‌های طلا..."
            : "Loading gold rates..."}
        </div>
      ) : error ? (
        <div className="mt-8 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-500">
          {error}
          <button
            type="button"
            onClick={() => {
              setError("");
              setLoading(true);
              fetchDashboard()
                .catch(() =>
                  setError(
                    locale === "fa"
                      ? "دریافت اطلاعات ناموفق بود."
                      : "Failed to load data."
                  )
                )
                .finally(() => setLoading(false));
            }}
            className="ms-3 font-bold underline"
          >
            {locale === "fa" ? "تلاش مجدد" : "Retry"}
          </button>
        </div>
      ) : (
        <>
          <GoldRateCards rates={rates} />

          <PublishGoldRateForm
            key={Object.values(initialPrices).join(":")}
        initialPrices={initialPrices}
            onPublish={publishNewRates}
            isPublishing={publishing}
          />

          {published && (
            <div className="mt-5 flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-600">
              <CheckCircle2 size={20} />
              {t("publishSuccess")}
            </div>
          )}

          {publishError && (
            <div className="mt-5 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-500">
              {publishError}
            </div>
          )}
        </>
      )}

      <section className="mt-8 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C49A45]/15 text-[#C49A45]">
            <History size={21} />
          </div>

          <div>
            <h2 className="text-xl font-bold">{t("rateHistory")}</h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              {t("historyDescription")}
            </p>
          </div>
        </div>

        {loading ? (
          <p className="py-8 text-center text-sm text-[var(--muted)]">
            {locale === "fa" ? "در حال بارگذاری..." : "Loading..."}
          </p>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-sm">
                <thead>
                  <tr className="border-b border-[var(--border)] text-[var(--muted)]">
                    <th className="px-4 py-4 text-start font-medium">
                      {t("publishDate")}
                    </th>

                    {purities.map((purity) => (
                      <th
                        key={purity}
                        className="px-4 py-4 text-start font-medium"
                      >
                        {purity}
                      </th>
                    ))}

                    <th className="px-4 py-4 text-start font-medium">
                      {t("publisher")}
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {history.map((record) => (
                    <tr
                      key={record.id}
                      className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--hover)]"
                    >
                      <td className="whitespace-nowrap px-4 py-4 text-[var(--muted)]">
                        {dateFormatter.format(record.date)}
                      </td>

                      {purities.map((purity) => (
                        <td
                          key={purity}
                          className="whitespace-nowrap px-4 py-4 font-semibold tabular-nums"
                        >
                          {record.rates[purity] !== undefined
                            ? numberFormatter.format(record.rates[purity])
                            : "—"}
                        </td>
                      ))}

                      <td className="whitespace-nowrap px-4 py-4">
                        {record.publisher}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {history.length === 0 && (
              <p className="py-8 text-center text-sm text-[var(--muted)]">
                {t("noHistory")}
              </p>
            )}
          </>
        )}
      </section>
    </>
  );
}
