"use client";

import { useEffect, useState } from "react";
import { useLocale } from "next-intl";
import { io } from "socket.io-client";

interface GoldRate {
  id: string;
  karat: string;
  purity: string;
  pricePerGram: number;
  currency: string;
}

interface RatesResponse {
  success: boolean;
  data?: {
    publishedAt: string;
    rates: GoldRate[];
  };
  message?: string;
}

const REALTIME_URL =
  process.env.NEXT_PUBLIC_REALTIME_URL ?? "http://localhost:4001";

export default function GoldRateSection() {
  const locale = useLocale();
  const isRTL = locale === "fa";

  const [rates, setRates] = useState<GoldRate[]>([]);
  const [publishedAt, setPublishedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    let active = true;

    const fetchRates = async () => {
      try {
        const response = await fetch("/api/rates/latest", {
          cache: "no-store",
        });

        const result: RatesResponse = await response.json();

        if (!response.ok || !result.success || !result.data) {
          throw new Error(result.message || "Failed to fetch rates");
        }

        if (!active) return;

        setRates(result.data.rates);
        setPublishedAt(result.data.publishedAt);
        setError(false);
      } catch (err) {
        if (!active) return;
        console.error("Failed to fetch gold rates:", err);
        setError(true);
      } finally {
        if (active) setLoading(false);
      }
    };

    // دریافت اولیه نرخ‌ها
    void fetchRates();

    // اتصال به سرور Realtime
    const socket = io(REALTIME_URL, {
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
    });

    socket.on("connect", () => {
      if (!active) return;
      console.log("Gold rates realtime connected:", socket.id);
      setIsConnected(true);
    });

    socket.on("disconnect", (reason) => {
      if (!active) return;
      console.log("Gold rates realtime disconnected:", reason);
      setIsConnected(false);
    });

    socket.on("connect_error", (err) => {
      if (!active) return;
      console.error("Realtime connection error:", err.message);
      setIsConnected(false);
    });

    socket.on("rates:published", (payload) => {
      if (!active) return;
      console.log("New gold rates publication received:", payload);
      void fetchRates();
    });

    return () => {
      active = false;
      socket.removeAllListeners();
      socket.disconnect();
    };
  }, []);

  const formatPrice = (price: number, currency: string) =>
    new Intl.NumberFormat(locale === "fa" ? "fa-AF" : "en-US", {
      maximumFractionDigits: 2,
    }).format(price) + ` ${currency}`;

  const formatDate = (date: string) =>
    new Intl.DateTimeFormat(locale === "fa" ? "fa-AF" : "en-US", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(date));

  return (
    <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
      <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="mb-3 text-xs font-semibold tracking-[0.25em] text-[#c9a45c]">
            {isRTL ? "نرخ رسمی اتحادیه" : "OFFICIAL UNION RATES"}
          </p>

          <h2 className="text-3xl font-bold text-white sm:text-4xl">
            {isRTL ? "نرخ روز طلا" : "Today's Gold Rates"}
          </h2>

          <p className="mt-3 text-sm text-gray-400">
            {isRTL
              ? "آخرین نرخ‌های رسمی منتشرشده توسط اتحادیه"
              : "Latest officially published gold rates"}
          </p>
        </div>

        <div className="flex flex-col gap-2 text-sm text-gray-400">
          {publishedAt && (
            <div>
              {isRTL ? "آخرین بروزرسانی: " : "Last updated: "}
              <span className="text-[#d8b56d]">{formatDate(publishedAt)}</span>
            </div>
          )}

          <div className="flex items-center gap-2">
            <span
              className={`h-2 w-2 rounded-full ${
                isConnected ? "bg-emerald-400" : "bg-red-400"
              }`}
            />
            <span>
              {isRTL
                ? isConnected
                  ? "اتصال زنده فعال است"
                  : "اتصال زنده قطع است"
                : isConnected
                ? "Live connection active"
                : "Live connection disconnected"}
            </span>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-48 animate-pulse rounded-2xl border border-white/10 bg-white/[0.03]"
            />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-8 text-center text-red-300">
          {isRTL
            ? "دریافت نرخ طلا با مشکل مواجه شد."
            : "Unable to load gold rates."}
        </div>
      ) : rates.length === 0 ? (
        <div className="rounded-2xl border border-white/10 p-8 text-center text-gray-400">
          {isRTL
            ? "هنوز نرخی منتشر نشده است."
            : "No gold rates have been published yet."}
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {rates.map((rate) => (
            <article
              key={rate.id}
              className="group relative overflow-hidden rounded-2xl border border-[#c9a45c]/20 bg-gradient-to-br from-[#171a16] to-[#0b0e0c] p-6 transition duration-300 hover:-translate-y-1 hover:border-[#c9a45c]/60"
            >
              <div className="absolute -right-12 -top-12 h-32 w-32 rounded-full bg-[#c9a45c]/5 blur-2xl transition group-hover:bg-[#c9a45c]/10" />

              <div className="relative">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-400">
                    {isRTL ? "عیار طلا" : "Gold Purity"}
                  </span>

                  <span className="rounded-lg border border-[#c9a45c]/20 bg-[#c9a45c]/10 px-3 py-1 text-sm font-bold text-[#d8b56d]">
                    {rate.purity}
                  </span>
                </div>

                <div className="mt-9">
                  <p className="text-xs text-gray-500">
                    {isRTL ? "قیمت هر گرام" : "Price per gram"}
                  </p>

                  <h3 className="mt-2 break-words text-2xl font-bold tracking-tight text-white">
                    {formatPrice(rate.pricePerGram, rate.currency)}
                  </h3>
                </div>

                <div className="mt-7 flex items-center gap-2 border-t border-white/10 pt-4">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  <span className="text-xs text-gray-500">
                    {isRTL ? "نرخ رسمی منتشرشده" : "Official published rate"}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <div className="mt-6 text-xs leading-6 text-gray-500">
        {isRTL
          ? "توجه: این نرخ‌ها بر اساس آخرین نشر رسمی اتحادیه نمایش داده می‌شوند."
          : "Note: Rates are displayed according to the latest official union publication."}
      </div>
    </section>
  );
}
