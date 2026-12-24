"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import StoreStatusToggle from "./StoreStatusToggle";
import { useLocale, useTranslations } from "next-intl";
import {
  ArrowLeft,
  Edit,
  Globe,
  Mail,
  Phone,
  Store,
  User,
  CalendarDays,
  Loader2,
} from "lucide-react";

import type { JewelryStore, StoreApiResponse } from "@/types/store";

interface Props {
  id: string;
}

export default function StoreDetails({ id }: Props) {
  const locale = useLocale();
  const t = useTranslations("Stores");

  const [store, setStore] = useState<JewelryStore | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function getStore() {
      try {
        const response = await fetch(`/api/stores/${id}`);
        const result = (await response.json()) as StoreApiResponse;

        if (!response.ok) {
          throw new Error(result.message || t("loadError"));
        }

        setStore(result.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : t("loadError"));
      } finally {
        setLoading(false);
      }
    }

    getStore();
  }, [id, t]);

  const isRTL = locale === "fa";

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <Loader2 className="animate-spin text-[#b58a35]" size={30} />
      </div>
    );
  }

  if (error || !store) {
    return (
      <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-5 text-sm text-red-500">
        {error || t("loadError")}
      </div>
    );
  }

  const details = [
    {
      label: t("storeName"),
      value: store.name,
      icon: Store,
    },
    {
      label: t("owner"),
      value: store.ownerName,
      icon: User,
    },
    {
      label: t("email"),
      value: store.email,
      icon: Mail,
      ltr: true,
    },
    {
      label: t("phone"),
      value: store.phone,
      icon: Phone,
      ltr: true,
    },
    {
      label: t("website"),
      value: store.websiteUrl || t("noWebsite"),
      icon: Globe,
      ltr: true,
    },
    {
      label: t("createdAt"),
      value: new Date(store.createdAt).toLocaleDateString(
        locale === "fa" ? "fa-IR" : "en-US"
      ),
      icon: CalendarDays,
    },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-[#b58a35]/10 p-3 text-[#b58a35]">
            <Store size={25} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-[var(--foreground)]">
              {t("storeDetails")}
            </h1>
            <p className="mt-1 text-sm text-[var(--muted)]">{store.name}</p>
          </div>
        </div>

        <div className="flex gap-2">
          <Link
            href={`/${locale}/stores`}
            className="flex items-center gap-2 rounded-xl border border-[var(--border)] px-4 py-2.5 text-sm font-medium text-[var(--foreground)] hover:bg-[var(--hover)]"
          >
            <ArrowLeft size={17} />
            {t("cancel")}
          </Link>

          <Link
            href={`/${locale}/stores/${store.id}/edit`}
            className="flex items-center gap-2 rounded-xl bg-[#b58a35] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#a0782e]"
          >
            <Edit size={17} />
            {t("edit")}
          </Link>
        </div>
      </div>

      {/* Status */}
      <StoreStatusToggle storeId={store.id} initialStatus={store.isActive} />

      {/* Store Information */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6">
        <h2 className="mb-6 text-lg font-bold text-[var(--foreground)]">
          {t("storeDetails")}
        </h2>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {details.map((item) => {
            const Icon = item.icon;

            return (
              <div key={item.label} className="flex items-start gap-3">
                <div className="rounded-lg bg-[#b58a35]/10 p-2.5 text-[#b58a35]">
                  <Icon size={19} />
                </div>

                <div className="min-w-0">
                  <p className="text-xs text-[var(--muted)]">{item.label}</p>

                  <p
                    dir={item.ltr ? "ltr" : isRTL ? "rtl" : "ltr"}
                    className="mt-1 break-words text-sm font-medium text-[var(--foreground)]"
                  >
                    {item.value}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Pricing Configurations */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6">
        <h2 className="mb-5 text-lg font-bold text-[var(--foreground)]">
          تنظیمات قیمت‌گذاری
        </h2>

        {!store.pricingConfigs?.length ? (
          <p className="text-sm text-[var(--muted)]">
            هنوز تنظیمات قیمت‌گذاری ثبت نشده است.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] text-start text-[var(--muted)]">
                  <th className="p-3 text-start">عیار</th>
                  <th className="p-3 text-start">نوع تعدیل</th>
                  <th className="p-3 text-start">تعدیل خرید</th>
                  <th className="p-3 text-start">تعدیل فروش</th>
                  <th className="p-3 text-start">وضعیت</th>
                </tr>
              </thead>

              <tbody>
                {store.pricingConfigs.map((config) => (
                  <tr
                    key={config.id}
                    className="border-b border-[var(--border)] last:border-0"
                  >
                    <td className="p-3 font-medium text-[var(--foreground)]">
                      {config.karat.replace("KARAT_", "")}
                    </td>
                    <td className="p-3 text-[var(--foreground)]">
                      {config.adjustmentType === "FIXED"
                        ? "مقدار ثابت"
                        : "درصدی"}
                    </td>
                    <td className="p-3 text-[var(--foreground)]">
                      {config.buyAdjustment}
                    </td>
                    <td className="p-3 text-[var(--foreground)]">
                      {config.sellAdjustment}
                    </td>
                    <td className="p-3">
                      <span
                        className={
                          config.isEnabled
                            ? "text-emerald-500"
                            : "text-[var(--muted)]"
                        }
                      >
                        {config.isEnabled ? "فعال" : "غیرفعال"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
