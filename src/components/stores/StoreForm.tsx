"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { ArrowLeft, Loader2, Save, Store } from "lucide-react";

import type { JewelryStore, StoreApiResponse } from "@/types/store";

interface StoreFormProps {
  mode: "create" | "edit";
  initialData?: JewelryStore;
}

export default function StoreForm({ mode, initialData }: StoreFormProps) {
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations("Stores");

  const [form, setForm] = useState({
    name: initialData?.name ?? "",
    ownerName: initialData?.ownerName ?? "",
    email: initialData?.email ?? "",
    phone: initialData?.phone ?? "",
    websiteUrl: initialData?.websiteUrl ?? "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const payload = {
        ...form,
        websiteUrl: form.websiteUrl.trim() || null,
      };

      const response = await fetch(
        mode === "create" ? "/api/stores" : `/api/stores/${initialData?.id}`,
        {
          method: mode === "create" ? "POST" : "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      const result = (await response.json()) as StoreApiResponse;

      if (!response.ok) {
        throw new Error(result.message || t("saveError"));
      }

      router.push(`/${locale}/stores`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : t("saveError"));
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--foreground)] outline-none transition focus:border-[#b58a35] focus:ring-2 focus:ring-[#b58a35]/15";

  const fields = [
    {
      name: "name",
      label: t("storeName"),
      placeholder: t("storeName"),
      required: true,
      type: "text",
    },
    {
      name: "ownerName",
      label: t("owner"),
      placeholder: t("owner"),
      required: true,
      type: "text",
    },
    {
      name: "email",
      label: t("email"),
      placeholder: "example@email.com",
      required: true,
      type: "email",
    },
    {
      name: "phone",
      label: t("phone"),
      placeholder: "+93 7XX XXX XXX",
      required: true,
      type: "tel",
    },
    {
      name: "websiteUrl",
      label: t("website"),
      placeholder: t("websitePlaceholder"),
      required: false,
      type: "url",
    },
  ] as const;

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-10">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-[#b58a35]/10 p-3 text-[#b58a35]">
          <Store size={24} />
        </div>

        <div>
          <h1 className="text-2xl font-bold text-[var(--foreground)]">
            {mode === "create" ? t("newStore") : t("editStore")}
          </h1>

          <p className="mt-1 text-sm text-[var(--muted)]">{t("description")}</p>
        </div>
      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)]"
      >
        <div className="grid grid-cols-1 gap-5 p-6 sm:grid-cols-2">
          {fields.map((field) => (
            <div key={field.name}>
              <label
                htmlFor={field.name}
                className="mb-2 block text-sm font-semibold text-[var(--foreground)]"
              >
                {field.label}
                {field.required && <span className="ms-1 text-red-500">*</span>}
              </label>

              <input
                id={field.name}
                name={field.name}
                type={field.type}
                value={form[field.name]}
                onChange={handleChange}
                placeholder={field.placeholder}
                required={field.required}
                dir={
                  field.name === "websiteUrl" ||
                  field.name === "email" ||
                  field.name === "phone"
                    ? "ltr"
                    : undefined
                }
                className={inputClass}
              />
            </div>
          ))}
        </div>

        {error && (
          <div className="mx-6 mb-5 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-500">
            {error}
          </div>
        )}

        <div className="flex flex-col-reverse justify-between gap-3 border-t border-[var(--border)] p-5 sm:flex-row">
          <button
            type="button"
            onClick={() => router.back()}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-medium text-[var(--foreground)] transition hover:bg-[var(--hover)]"
          >
            <ArrowLeft size={17} />
            {t("cancel")}
          </button>

          <button
            type="submit"
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#b58a35] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#a0782e] disabled:opacity-50"
          >
            {loading ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <Save size={17} />
            )}

            {loading
              ? t("saving")
              : mode === "create"
              ? t("saveStore")
              : t("saveChanges")}
          </button>
        </div>
      </form>
    </div>
  );
}
