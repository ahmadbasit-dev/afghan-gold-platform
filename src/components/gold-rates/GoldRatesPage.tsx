"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";

import {
  Search,
  Plus,
  Coins,
  TrendingUp,
  TrendingDown,
  History,
  Pencil,
  X,
  Check,
} from "lucide-react";

import { useLocale, useTranslations } from "next-intl";

import SummaryCard from "./SummaryCard";

import type {
  Purity,
  GoldRate,
  HistoryRecord,
  ApiKarat,
  ApiRatePublication,
  ApiHistoryResponse,
  ApiLatestRateResponse,
} from "@/types/gold-rate";

const purities: Purity[] = ["24K", "22K", "21K", "18K"];

const emptyPrices: Record<Purity, string> = {
  "24K": "",
  "22K": "",
  "21K": "",
  "18K": "",
};

// Convert UI purity to database karat
const purityToKarat: Record<Purity, ApiKarat> = {
  "24K": "KARAT_24",
  "22K": "KARAT_22",
  "21K": "KARAT_21",
  "18K": "KARAT_18",
};

// Convert database karat to UI purity
const karatToPurity: Record<ApiKarat, Purity> = {
  KARAT_24: "24K",
  KARAT_22: "22K",
  KARAT_21: "21K",
  KARAT_18: "18K",
};

// Convert publication rates to UI price object
function getPublicationPrices(
  publication: ApiRatePublication
): Record<Purity, number> {
  const prices: Record<Purity, number> = {
    "24K": 0,
    "22K": 0,
    "21K": 0,
    "18K": 0,
  };

  for (const rate of publication.rates) {
    prices[karatToPurity[rate.karat]] = Number(rate.pricePerGram);
  }

  return prices;
}

// Convert API history to UI history
function mapHistory(publications: ApiRatePublication[]): HistoryRecord[] {
  return publications.map((publication) => ({
    id: publication.id,
    date: publication.publishedAt ?? "",
    prices: getPublicationPrices(publication),
    publisher: "مدیریت اتحادیه",
  }));
}

export default function GoldRatesPage() {
  const t = useTranslations("GoldRates");
  const locale = useLocale();
  const isRTL = locale === "fa";

  const [rates, setRates] = useState<GoldRate[]>([]);
  const [history, setHistory] = useState<HistoryRecord[]>([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const [showPublishModal, setShowPublishModal] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  const [prices, setPrices] = useState<Record<Purity, string>>(emptyPrices);
  const [editing, setEditing] = useState<GoldRate | null>(null);

  const numberFormatter = new Intl.NumberFormat(isRTL ? "fa-AF" : "en-US");

  const dateFormatter = new Intl.DateTimeFormat(isRTL ? "fa-AF" : "en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  // Fetch latest rates and publication history without changing React state
  const fetchRateData = useCallback(async () => {
    const [latestResponse, historyResponse] = await Promise.all([
      fetch("/api/rates/latest", { cache: "no-store" }),
      fetch("/api/rates/history?limit=50", { cache: "no-store" }),
    ]);

    const latestData = (await latestResponse.json()) as ApiLatestRateResponse;
    const historyData = (await historyResponse.json()) as ApiHistoryResponse;

    if (!latestResponse.ok && latestResponse.status !== 404) {
      throw new Error(latestData.message || "Failed to fetch latest rates");
    }

    if (!historyResponse.ok || !historyData.success) {
      throw new Error("Failed to fetch rate history");
    }

    const publications = historyData.data;
    const latestPublication = latestResponse.ok ? latestData.data : undefined;

    if (!latestPublication) {
      return {
        history: mapHistory(publications),
        rates: [] as GoldRate[],
      };
    }

    const currentPrices = getPublicationPrices(latestPublication);

    const previousPublication = publications.find(
      (publication) => publication.id !== latestPublication.id
    );

    const previousPrices = previousPublication
      ? getPublicationPrices(previousPublication)
      : currentPrices;

    const nextRates: GoldRate[] = latestPublication.rates.map((rate) => {
      const purity = karatToPurity[rate.karat];

      return {
        id: rate.id,
        purity,
        price: Number(rate.pricePerGram),
        previousPrice: previousPrices[purity],
        updatedAt: latestPublication.publishedAt ?? "",
        publisher: "مدیریت اتحادیه",
      };
    });

    return {
      history: mapHistory(publications),
      rates: nextRates,
    };
  }, []);

  // Refresh helper used after publishing rates
  const loadData = useCallback(async () => {
    try {
      setError("");
      const result = await fetchRateData();
      setHistory(result.history);
      setRates(result.rates);
    } catch (err) {
      console.error("Load Gold Rates Error:", err);
      setError(
        err instanceof Error ? err.message : "Failed to load gold rates"
      );
    } finally {
      setLoading(false);
    }
  }, [fetchRateData]);

  // Initial data loading
  useEffect(() => {
    let active = true;

    fetchRateData()
      .then((result) => {
        if (!active) return;
        setHistory(result.history);
        setRates(result.rates);
      })
      .catch((err: unknown) => {
        if (!active) return;
        console.error("Load Gold Rates Error:", err);
        setError(
          err instanceof Error ? err.message : "Failed to load gold rates"
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [fetchRateData]);

  // Search and filter
  const filteredRates = useMemo(() => {
    return rates.filter((rate) => {
      const matchesSearch = rate.purity
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesFilter = filter === "all" || rate.purity === filter;

      return matchesSearch && matchesFilter;
    });
  }, [rates, search, filter]);

  // Publish new rates
  async function publishRates(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsedRates = purities.map((purity) => ({
      karat: purityToKarat[purity],
      pricePerGram: Number(prices[purity]),
    }));

    const hasInvalidPrice = parsedRates.some(
      (rate) => !Number.isFinite(rate.pricePerGram) || rate.pricePerGram <= 0
    );

    if (hasInvalidPrice) {
      setError("لطفاً قیمت معتبر برای تمام عیارها وارد کنید.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      const response = await fetch("/api/rates/publications", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          rates: parsedRates,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to publish rates");
      }

      await loadData();

      setPrices(emptyPrices);
      setEditing(null);
      setShowPublishModal(false);
      setSuccess(t("publishSuccess"));
    } catch (err) {
      console.error("Publish Rates Error:", err);

      setError(err instanceof Error ? err.message : "Failed to publish rates");
    } finally {
      setSubmitting(false);
    }
  }

  // Open publish modal for a new publication
  function openNewPublication() {
    setEditing(null);
    setPrices(emptyPrices);
    setError("");
    setShowPublishModal(true);
  }

  // Open publish modal with current prices for correction
  function openCorrection(rate: GoldRate) {
    const currentPrices = { ...emptyPrices };

    for (const currentRate of rates) {
      currentPrices[currentRate.purity] = String(currentRate.price);
    }

    setPrices(currentPrices);
    setEditing(rate);
    setError("");
    setShowPublishModal(true);
  }

  function closePublishModal() {
    if (submitting) return;

    setShowPublishModal(false);
    setEditing(null);
  }

  const totalRates = rates.length;

  return (
    <div className="space-y-7">
      {/* Page heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">{t("title")}</h1>

          <p className="mt-2 text-sm text-[var(--muted)]">{t("description")}</p>
        </div>

        <button
          onClick={openNewPublication}
          className="flex items-center gap-2 rounded-xl bg-[#C49A45] px-5 py-3 text-sm font-bold text-black transition hover:bg-[#d5ad5c]"
        >
          {t("publishNew")}
          <Plus size={18} />
        </button>
      </div>

      {/* Success message */}
      {success && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-600">
          <span className="flex items-center gap-2">
            <Check size={18} />
            {success}
          </span>

          <button onClick={() => setSuccess("")} aria-label="Close">
            <X size={17} />
          </button>
        </div>
      )}

      {/* Error message */}
      {error && (
        <div className="flex items-center justify-between rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-500">
          <span>{error}</span>

          <button onClick={() => setError("")} aria-label="Close">
            <X size={17} />
          </button>
        </div>
      )}

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard
          icon={<Coins size={21} />}
          label={t("totalPurities")}
          value={numberFormatter.format(totalRates)}
        />

        <SummaryCard
          icon={<TrendingUp size={21} />}
          label={t("current24K")}
          value={`${numberFormatter.format(
            rates.find((rate) => rate.purity === "24K")?.price ?? 0
          )} AFN`}
        />

        <SummaryCard
          icon={<History size={21} />}
          label={t("historyCount")}
          value={numberFormatter.format(history.length)}
        />
      </div>

      {/* Rates and history section */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)]">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] p-5">
          <div>
            <h2 className="text-lg font-bold">{t("ratesList")}</h2>

            <p className="mt-1 text-xs text-[var(--muted)]">
              {t("ratesListDescription")}
            </p>
          </div>

          <button
            onClick={() => setShowHistory(!showHistory)}
            className="flex items-center gap-2 rounded-lg border border-[var(--border)] px-3 py-2 text-sm hover:bg-[var(--hover)]"
          >
            <History size={17} />

            {showHistory ? t("showRates") : t("viewHistory")}
          </button>
        </div>

        {/* Search and filter */}
        <div className="flex flex-col gap-3 p-5 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={17}
              className={`absolute top-1/2 -translate-y-1/2 text-[var(--muted)] ${
                isRTL ? "right-3" : "left-3"
              }`}
            />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t("searchPurity")}
              className={`h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] text-sm outline-none focus:border-[#C49A45] ${
                isRTL ? "pr-10 pl-4" : "pl-10 pr-4"
              }`}
            />
          </div>

          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            className="h-11 rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 text-sm outline-none focus:border-[#C49A45]"
          >
            <option value="all">{t("allPurities")}</option>

            {purities.map((purity) => (
              <option key={purity} value={purity}>
                {purity}
              </option>
            ))}
          </select>
        </div>

        {/* Loading, history or rates */}
        {loading ? (
          <p className="p-10 text-center text-sm text-[var(--muted)]">
            در حال دریافت اطلاعات...
          </p>
        ) : showHistory ? (
          <HistoryTable
            history={history}
            formatter={numberFormatter}
            dateFormatter={dateFormatter}
            t={t}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead>
                <tr className="border-y border-[var(--border)] text-[var(--muted)]">
                  <th className="px-5 py-4 text-start font-medium">
                    {t("purity")}
                  </th>

                  <th className="px-5 py-4 text-start font-medium">
                    {t("price")}
                  </th>

                  <th className="px-5 py-4 text-start font-medium">
                    {t("change")}
                  </th>

                  <th className="px-5 py-4 text-start font-medium">
                    {t("updatedAt")}
                  </th>

                  <th className="px-5 py-4 text-start font-medium">
                    {t("publisher")}
                  </th>

                  <th className="px-5 py-4 text-start font-medium">
                    {t("actions")}
                  </th>
                </tr>
              </thead>

              <tbody>
                {filteredRates.map((rate) => {
                  const change =
                    rate.previousPrice > 0
                      ? ((rate.price - rate.previousPrice) /
                          rate.previousPrice) *
                        100
                      : 0;

                  return (
                    <tr
                      key={rate.id}
                      className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--hover)]"
                    >
                      <td className="px-5 py-5 font-bold">{rate.purity}</td>

                      <td className="px-5 py-5 font-bold tabular-nums">
                        {numberFormatter.format(rate.price)}

                        <span className="ms-1 text-xs text-[var(--muted)]">
                          AFN
                        </span>
                      </td>

                      <td className="px-5 py-5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold ${
                            change >= 0
                              ? "bg-emerald-500/10 text-emerald-500"
                              : "bg-red-500/10 text-red-500"
                          }`}
                        >
                          {change >= 0 ? (
                            <TrendingUp size={13} />
                          ) : (
                            <TrendingDown size={13} />
                          )}
                          {change > 0 ? "+" : ""}
                          {change.toFixed(2)}%
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-5 py-5 text-[var(--muted)]">
                        {rate.updatedAt
                          ? dateFormatter.format(new Date(rate.updatedAt))
                          : "—"}
                      </td>

                      <td className="px-5 py-5">{rate.publisher}</td>

                      <td className="px-5 py-5">
                        <button
                          onClick={() => openCorrection(rate)}
                          className="flex items-center gap-2 rounded-lg border border-[var(--border)] px-3 py-2 text-xs hover:border-[#C49A45] hover:text-[#C49A45]"
                        >
                          <Pencil size={14} />
                          {t("edit")}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {filteredRates.length === 0 && (
              <p className="p-10 text-center text-sm text-[var(--muted)]">
                {t("noResults")}
              </p>
            )}
          </div>
        )}
      </section>

      {/* Publish modal */}
      {showPublishModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-2xl rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">
                  {editing ? t("editRate") : t("publishNew")}
                </h2>

                <p className="mt-1 text-sm text-[var(--muted)]">
                  {t("publishDescription")}
                </p>
              </div>

              <button
                onClick={closePublishModal}
                disabled={submitting}
                className="rounded-lg p-2 hover:bg-[var(--hover)] disabled:opacity-50"
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={publishRates}>
              <div className="grid gap-4 sm:grid-cols-2">
                {purities.map((purity) => (
                  <label key={purity} className="block">
                    <span className="mb-2 block text-sm font-semibold">
                      {t("gold")} {purity}
                    </span>

                    <input
                      type="number"
                      min="0.01"
                      step="any"
                      required
                      value={prices[purity]}
                      onChange={(event) =>
                        setPrices((current) => ({
                          ...current,
                          [purity]: event.target.value,
                        }))
                      }
                      placeholder={t("enterPrice")}
                      className="h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 text-sm outline-none focus:border-[#C49A45]"
                    />
                  </label>
                ))}
              </div>

              <div className="mt-7 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={closePublishModal}
                  disabled={submitting}
                  className="rounded-xl border border-[var(--border)] px-5 py-3 text-sm disabled:opacity-50"
                >
                  {t("cancel")}
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-[#C49A45] px-5 py-3 text-sm font-bold text-black hover:bg-[#d5ad5c] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting
                    ? "در حال ثبت..."
                    : editing
                    ? t("saveChanges")
                    : t("confirmPublish")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// History table
function HistoryTable({
  history,
  formatter,
  dateFormatter,
  t,
}: {
  history: HistoryRecord[];
  formatter: Intl.NumberFormat;
  dateFormatter: Intl.DateTimeFormat;
  t: ReturnType<typeof useTranslations<"GoldRates">>;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] text-sm">
        <thead>
          <tr className="border-y border-[var(--border)] text-[var(--muted)]">
            <th className="px-5 py-4 text-start font-medium">
              {t("publishDate")}
            </th>

            {purities.map((purity) => (
              <th key={purity} className="px-5 py-4 text-start font-medium">
                {purity}
              </th>
            ))}

            <th className="px-5 py-4 text-start font-medium">
              {t("publisher")}
            </th>
          </tr>
        </thead>

        <tbody>
          {history.map((record) => (
            <tr
              key={record.id}
              className="border-b border-[var(--border)] last:border-0"
            >
              <td className="whitespace-nowrap px-5 py-4">
                {record.date
                  ? dateFormatter.format(new Date(record.date))
                  : "—"}
              </td>

              {purities.map((purity) => (
                <td
                  key={purity}
                  className="px-5 py-4 font-semibold tabular-nums"
                >
                  {formatter.format(record.prices[purity])}
                </td>
              ))}

              <td className="px-5 py-4">{record.publisher}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {history.length === 0 && (
        <p className="p-10 text-center text-sm text-[var(--muted)]">
          هنوز تاریخچه‌ای ثبت نشده است.
        </p>
      )}
    </div>
  );
}
