
"use client";

import { useState, type FormEvent } from "react";
import { Send } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

type Purity = "24K" | "22K" | "21K" | "18K";

interface Props {
  initialPrices: Record<Purity, string>;
  onPublish: (prices: Record<string, number>) => Promise<void>;
  isPublishing: boolean;
}

const fields: Purity[] = ["24K", "22K", "21K", "18K"];

export default function PublishGoldRateForm({
  initialPrices,
  onPublish,
  isPublishing,
}: Props) {
  const t = useTranslations("Dashboard");
  const locale = useLocale();

  const [prices, setPrices] = useState<Record<Purity, string>>(
    initialPrices,
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsedPrices = Object.fromEntries(
      fields.map((purity) => [purity, Number(prices[purity])]),
    ) as Record<Purity, number>;

    if (
      fields.some(
        (purity) =>
          !Number.isFinite(parsedPrices[purity]) ||
          parsedPrices[purity] <= 0,
      )
    ) {
      return;
    }

    await onPublish(parsedPrices);
  }

  return (
    <section className="mt-8 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-6">
      <div className="mb-6">
        <h2 className="text-xl font-bold">{t("publishRate")}</h2>

        <p className="mt-1 text-sm text-[var(--muted)]">
          {t("publishDescription")}
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {fields.map((purity) => (
            <div key={purity}>
              <label
                htmlFor={`price-${purity}`}
                className="mb-2 block text-sm font-semibold"
              >
                {t("gold")} {purity}
              </label>

              <input
                id={`price-${purity}`}
                type="number"
                min="0.01"
                step="any"
                required
                disabled={isPublishing}
                value={prices[purity]}
                onChange={(event) =>
                  setPrices((current) => ({
                    ...current,
                    [purity]: event.target.value,
                  }))
                }
                className="h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 text-sm outline-none transition focus:border-[#C49A45] disabled:opacity-50"
                placeholder="5200"
              />
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] pt-5">
          <p className="text-xs text-[var(--muted)]">
            {t("pricePerGram")}
          </p>

          <button
            type="submit"
            disabled={isPublishing}
            className="flex items-center gap-2 rounded-xl bg-[#C49A45] px-5 py-3 text-sm font-bold text-black transition hover:bg-[#d5ad5c] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Send size={17} />

            {isPublishing
              ? locale === "fa"
                ? "در حال انتشار..."
                : "Publishing..."
              : t("publishRate")}
          </button>
        </div>
      </form>
    </section>
  );
}
