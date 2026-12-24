
"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Power, Loader2 } from "lucide-react";

interface Props {
  storeId: string;
  initialStatus: boolean;
}

export default function StoreStatusToggle({
  storeId,
  initialStatus,
}: Props) {
  const t = useTranslations("Stores");

  const [isActive, setIsActive] = useState(initialStatus);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function toggleStatus() {
    if (loading) return;

    const nextStatus = !isActive;

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`/api/stores/${storeId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          isActive: nextStatus,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || t("statusUpdateError"));
      }

      setIsActive(result.data.isActive);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : t("statusUpdateError")
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div
            className={`rounded-xl p-3 ${
              isActive
                ? "bg-emerald-500/10 text-emerald-500"
                : "bg-red-500/10 text-red-500"
            }`}
          >
            <Power size={23} />
          </div>

          <div>
            <p className="font-semibold text-[var(--foreground)]">
              {t("status")}
            </p>

            <p
              className={`mt-1 text-sm font-medium ${
                isActive ? "text-emerald-500" : "text-red-500"
              }`}
            >
              {isActive ? t("active") : t("inactive")}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={toggleStatus}
          disabled={loading}
          className={`flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-50 ${
            isActive
              ? "bg-red-500 hover:bg-red-600"
              : "bg-emerald-600 hover:bg-emerald-700"
          }`}
        >
          {loading ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <Power size={18} />
          )}

          {loading
            ? t("saving")
            : isActive
              ? t("suspend")
              : t("activate")}
        </button>
      </div>

      {error && (
        <p className="mt-4 rounded-lg bg-red-500/10 p-3 text-sm text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}
