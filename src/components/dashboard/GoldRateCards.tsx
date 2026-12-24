"use client";

import { Coins, TrendingUp, TrendingDown } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

export interface GoldRate {
  purity: "24K" | "22K" | "21K" | "18K";
  price: number;
  change: number;
  color: string;
}

interface Props {
  rates: GoldRate[];
}

export default function GoldRateCards({ rates }: Props) {
  const t = useTranslations("Dashboard");
  const locale = useLocale();

  const numberFormatter = new Intl.NumberFormat(
    locale === "fa" ? "fa-AF" : "en-US"
  );

  return (
    <section className="mt-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold">{t("goldRates")}</h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            {t("rateDescription")}
          </p>
        </div>

        <span className="rounded-lg border border-[var(--border)] px-3 py-2 text-xs text-[var(--muted)]">
          {t("demoData")}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {rates.map((rate) => {
          const isPositive = rate.change >= 0;
          const ChangeIcon = isPositive ? TrendingUp : TrendingDown;

          return (
            <article
              key={rate.purity}
              className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${rate.color} text-black`}
                  >
                    <Coins size={22} />
                  </div>

                  <div>
                    <h3 className="font-bold">
                      {t("gold")} {rate.purity}
                    </h3>
                    <p className="text-xs text-[var(--muted)]">
                      {t("purity")}
                    </p>
                  </div>
                </div>

                <span
                  className={`rounded-lg px-2 py-1 text-xs font-semibold ${
                    isPositive
                      ? "bg-emerald-500/10 text-emerald-500"
                      : "bg-red-500/10 text-red-500"
                  }`}
                >
                  <ChangeIcon className="mr-1 inline" size={13} />
                  {isPositive ? "+" : ""}
                  {rate.change.toFixed(2)}%
                </span>
              </div>

              <div className="mt-6">
                <p className="text-2xl font-bold tabular-nums">
                  {numberFormatter.format(rate.price)}
                  <span className="mr-1 text-sm font-medium text-[var(--muted)]">
                    {t("afn")}
                  </span>
                </p>

                <p className="mt-2 text-xs text-[var(--muted)]">
                  {t("pricePerGram")}
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}