"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import {
  Store,
  Search,
  Plus,
  Eye,
  Pencil,
  Trash2,
  CheckCircle2,
  XCircle,
  Globe,
  RefreshCw,
  ExternalLink,
  Loader2,
  X,
  ArrowUpDown,
  AlertTriangle,
} from "lucide-react";

import type { JewelryStore, StoresApiResponse } from "@/types/store";

type StatusFilter = "all" | "active" | "inactive";
type WebsiteFilter = "all" | "withWebsite" | "withoutWebsite";
type SortType = "newest" | "oldest" | "nameAZ";

export default function StoresPage() {
  const t = useTranslations("Stores");
  const locale = useLocale();
  const isRTL = locale === "fa";

  const [stores, setStores] = useState<JewelryStore[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [websiteFilter, setWebsiteFilter] = useState<WebsiteFilter>("all");
  const [sort, setSort] = useState<SortType>("newest");

  const [deleteTarget, setDeleteTarget] = useState<JewelryStore | null>(null);

  const getErrorMessage = useCallback(async (response: Response) => {
    try {
      const data = await response.json();
      return data.message || data.error || t("loadError");
    } catch {
      return t("loadError");
    }
  }, [t]);

  const fetchStores = useCallback(async () => {
    const response = await fetch("/api/stores", {
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    const result = (await response.json()) as StoresApiResponse;

    if (!Array.isArray(result.data)) {
      throw new Error(t("loadError"));
    }

    return result.data;
  }, [getErrorMessage, t]);

  const loadStores = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await fetchStores();
      setStores(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("loadError"));
    } finally {
      setLoading(false);
    }
  }, [fetchStores, t]);

  useEffect(() => {
    let active = true;

    fetchStores()
      .then((data) => {
        if (active) setStores(data);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : t("loadError"));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [fetchStores, t]);

  const statistics = useMemo(() => {
    const total = stores.length;
    const active = stores.filter((store) => store.isActive).length;
    const inactive = total - active;
    const withWebsite = stores.filter((store) =>
      Boolean(store.websiteUrl)
    ).length;

    return { total, active, inactive, withWebsite };
  }, [stores]);

  const filteredStores = useMemo(() => {
    const query = search.trim().toLowerCase();

    const result = stores.filter((store) => {
      const matchesSearch =
        !query ||
        store.id.toLowerCase().includes(query) ||
        store.name.toLowerCase().includes(query) ||
        store.ownerName.toLowerCase().includes(query) ||
        store.email.toLowerCase().includes(query) ||
        store.phone.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && store.isActive) ||
        (statusFilter === "inactive" && !store.isActive);

      const matchesWebsite =
        websiteFilter === "all" ||
        (websiteFilter === "withWebsite" && Boolean(store.websiteUrl)) ||
        (websiteFilter === "withoutWebsite" && !store.websiteUrl);

      return matchesSearch && matchesStatus && matchesWebsite;
    });

    return result.sort((a, b) => {
      if (sort === "nameAZ") {
        return a.name.localeCompare(b.name);
      }

      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();

      return sort === "newest" ? dateB - dateA : dateA - dateB;
    });
  }, [stores, search, statusFilter, websiteFilter, sort]);

  const handleDelete = async () => {
    if (!deleteTarget || deleting) return;

    setDeleting(true);
    setError("");
    setNotice("");

    try {
      const response = await fetch(`/api/stores/${deleteTarget.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      setStores((previous) =>
        previous.filter((store) => store.id !== deleteTarget.id)
      );

      setDeleteTarget(null);
      setNotice(t("deleteSuccess"));
    } catch (err) {
      setError(err instanceof Error ? err.message : t("deleteError"));
    } finally {
      setDeleting(false);
    }
  };

  const cardClass =
    "rounded-2xl border border-[var(--border)] bg-[var(--card)]";

  const inputClass =
    "w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--foreground)] outline-none transition focus:border-[#b58a35] focus:ring-2 focus:ring-[#b58a35]/15";

  const actionClass =
    "inline-flex h-9 w-9 items-center justify-center rounded-lg transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b58a35]";

  return (
    <div dir={isRTL ? "rtl" : "ltr"} className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <div className="rounded-xl bg-[#b58a35]/10 p-2.5 text-[#b58a35]">
              <Store size={23} />
            </div>

            <h1 className="text-2xl font-bold text-[var(--foreground)]">
              {t("title")}
            </h1>
          </div>

          <p className="mt-2 text-sm text-[var(--muted)]">{t("description")}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void loadStores()}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-[var(--border)] px-4 py-3 text-sm font-medium transition hover:bg-[var(--hover)] disabled:opacity-50"
          >
            <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
            {t("refresh")}
          </button>

          <Link
            href={`/${locale}/stores/new`}
            className="flex items-center gap-2 rounded-xl bg-[#b58a35] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#a0782e]"
          >
            <Plus size={18} />
            {t("addStore")}
          </Link>
        </div>
      </div>

      {/* Messages */}
      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-500">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError("")}
            aria-label={t("close")}
          >
            <X size={17} />
          </button>
        </div>
      )}

      {notice && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-600">
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice("")}
            aria-label={t("close")}
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: t("totalStores"),
            value: statistics.total,
            icon: Store,
            color: "text-[#b58a35]",
            bg: "bg-[#b58a35]/10",
          },
          {
            label: t("activeStores"),
            value: statistics.active,
            icon: CheckCircle2,
            color: "text-emerald-500",
            bg: "bg-emerald-500/10",
          },
          {
            label: t("inactive"),
            value: statistics.inactive,
            icon: XCircle,
            color: "text-red-500",
            bg: "bg-red-500/10",
          },
          {
            label: t("withWebsite"),
            value: statistics.withWebsite,
            icon: Globe,
            color: "text-blue-500",
            bg: "bg-blue-500/10",
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div key={item.label} className={`${cardClass} p-5`}>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-[var(--muted)]">{item.label}</p>
                  <p className="mt-3 text-3xl font-bold tabular-nums text-[var(--foreground)]">
                    {item.value}
                  </p>
                </div>

                <div className={`rounded-2xl p-3 ${item.bg} ${item.color}`}>
                  <Icon size={24} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Stores Table */}
      <section className={`${cardClass} overflow-hidden`}>
        <div className="border-b border-[var(--border)] p-5">
          <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
            <div>
              <h2 className="text-lg font-bold text-[var(--foreground)]">
                {t("storesList")}
              </h2>
              <p className="mt-1 text-sm text-[var(--muted)]">
                {t("storesListDescription")}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <div className="relative">
                <Search
                  size={18}
                  className={`absolute top-1/2 -translate-y-1/2 text-[var(--muted)] ${
                    isRTL ? "right-3" : "left-3"
                  }`}
                />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder={t("searchPlaceholder")}
                  className={`${inputClass} ${isRTL ? "pr-10" : "pl-10"}`}
                />
              </div>

              <select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value as StatusFilter)
                }
                className={inputClass}
                aria-label={t("filterByStatus")}
              >
                <option value="all">{t("allStatuses")}</option>
                <option value="active">{t("active")}</option>
                <option value="inactive">{t("inactive")}</option>
              </select>

              <select
                value={websiteFilter}
                onChange={(event) =>
                  setWebsiteFilter(event.target.value as WebsiteFilter)
                }
                className={inputClass}
                aria-label={t("filterByWebsite")}
              >
                <option value="all">{t("allWebsites")}</option>
                <option value="withWebsite">{t("withWebsite")}</option>
                <option value="withoutWebsite">{t("withoutWebsite")}</option>
              </select>

              <div className="relative">
                <ArrowUpDown
                  size={16}
                  className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-[var(--muted)] ${
                    isRTL ? "right-3" : "left-3"
                  }`}
                />
                <select
                  value={sort}
                  onChange={(event) => setSort(event.target.value as SortType)}
                  className={`${inputClass} ${isRTL ? "pr-9" : "pl-9"}`}
                  aria-label={t("sortBy")}
                >
                  <option value="newest">{t("newest")}</option>
                  <option value="oldest">{t("oldest")}</option>
                  <option value="nameAZ">{t("nameAZ")}</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 text-[var(--muted)]">
            <Loader2 size={30} className="animate-spin text-[#b58a35]" />
            <p className="text-sm">{t("loading")}</p>
          </div>
        ) : filteredStores.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
            <div className="rounded-2xl bg-[var(--hover)] p-4 text-[var(--muted)]">
              <Store size={30} />
            </div>
            <p className="mt-4 font-semibold text-[var(--foreground)]">
              {stores.length === 0 ? t("noStores") : t("emptySearch")}
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-sm">
                <thead className="bg-[var(--hover)] text-[var(--muted)]">
                  <tr>
                    <th className="px-5 py-4 text-start font-semibold">
                      {t("storeId")}
                    </th>
                    <th className="px-5 py-4 text-start font-semibold">
                      {t("storeName")}
                    </th>
                    <th className="px-5 py-4 text-start font-semibold">
                      {t("owner")}
                    </th>
                    <th className="px-5 py-4 text-start font-semibold">
                      {t("status")}
                    </th>
                    <th className="px-5 py-4 text-start font-semibold">
                      {t("website")}
                    </th>
                    <th className="px-5 py-4 text-end font-semibold">
                      {t("actions")}
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[var(--border)]">
                  {filteredStores.map((store) => (
                    <tr
                      key={store.id}
                      className="transition hover:bg-[var(--hover)]"
                    >
                      <td className="px-5 py-4">
                        <span
                          dir="ltr"
                          className="inline-block max-w-32 truncate rounded-lg bg-[var(--hover)] px-2.5 py-1 font-mono text-xs text-[var(--muted)]"
                          title={store.id}
                        >
                          {store.id}
                        </span>
                      </td>

                      <td className="px-5 py-4 font-semibold text-[var(--foreground)]">
                        {store.name}
                      </td>

                      <td className="px-5 py-4 text-[var(--foreground)]">
                        {store.ownerName}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                            store.isActive
                              ? "bg-emerald-500/10 text-emerald-600"
                              : "bg-red-500/10 text-red-500"
                          }`}
                        >
                          {store.isActive ? (
                            <CheckCircle2 size={13} />
                          ) : (
                            <XCircle size={13} />
                          )}
                          {store.isActive ? t("active") : t("inactive")}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        {store.websiteUrl ? (
                          <a
                            href={store.websiteUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            dir="ltr"
                            title={store.websiteUrl}
                            className="inline-flex max-w-48 items-center gap-1.5 text-blue-500 hover:underline"
                          >
                            <Globe size={15} className="shrink-0" />
                            <span className="truncate">
                              {store.websiteUrl.replace(/^https?:\/\//, "")}
                            </span>
                            <ExternalLink size={13} className="shrink-0" />
                          </a>
                        ) : (
                          <span className="text-[var(--muted)]">
                            {t("noWebsite")}
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            href={`/${locale}/stores/${store.id}`}
                            title={t("view")}
                            aria-label={t("view")}
                            className={`${actionClass} text-blue-500 hover:bg-blue-500/10`}
                          >
                            <Eye size={17} />
                          </Link>

                          <Link
                            href={`/${locale}/stores/${store.id}/edit`}
                            title={t("edit")}
                            aria-label={t("edit")}
                            className={`${actionClass} text-[#b58a35] hover:bg-[#b58a35]/10`}
                          >
                            <Pencil size={17} />
                          </Link>

                          <button
                            type="button"
                            onClick={() => setDeleteTarget(store)}
                            title={t("delete")}
                            aria-label={t("delete")}
                            className={`${actionClass} text-red-500 hover:bg-red-500/10`}
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="border-t border-[var(--border)] px-5 py-4 text-sm text-[var(--muted)]">
              {t("showing")} {filteredStores.length} {t("of")} {stores.length}
            </div>
          </>
        )}
      </section>

      {/* Delete Confirmation Dialog */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !deleting) {
              setDeleteTarget(null);
            }
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-store-title"
            className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-2xl"
          >
            <div className="flex items-start gap-4">
              <div className="rounded-xl bg-red-500/10 p-3 text-red-500">
                <AlertTriangle size={24} />
              </div>

              <div className="min-w-0 flex-1">
                <h2
                  id="delete-store-title"
                  className="font-bold text-[var(--foreground)]"
                >
                  {t("deleteConfirmTitle")}
                </h2>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                  {t("deleteConfirmDescription", {
                    name: deleteTarget.name,
                  })}
                </p>
              </div>

              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                aria-label={t("close")}
                className="rounded-lg p-2 text-[var(--muted)] hover:bg-[var(--hover)] disabled:opacity-50"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-medium text-[var(--foreground)] transition hover:bg-[var(--hover)] disabled:opacity-50"
              >
                {t("cancel")}
              </button>

              <button
                type="button"
                onClick={() => void handleDelete()}
                disabled={deleting}
                className="flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {deleting && <Loader2 size={16} className="animate-spin" />}
                {deleting ? t("deleting") : t("confirm")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
