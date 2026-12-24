"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";

import {
  Megaphone,
  Search,
  Plus,
  Eye,
  Pencil,
  Trash2,
  X,
  CalendarDays,
  Send,
  FileText,
  AlertTriangle,
} from "lucide-react";

import { useLocale, useTranslations } from "next-intl";

import {
  emptyForm,
  type Announcement,
  type AnnouncementCategory,
  type AnnouncementPriority,
  type AnnouncementStatus,
} from "@/types/announcements";

import {
  getAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement as deleteAnnouncementApi,
} from "@/lib/api/announcements";

export default function AnnouncementsPage() {
  const t = useTranslations("Announcements");
  const locale = useLocale();
  const isRTL = locale === "fa";

  // -----------------------------------
  // States
  // -----------------------------------

  const [announcements, setAnnouncements] = useState<Announcement[]>([]);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const [modal, setModal] = useState<"add" | "edit" | "details" | null>(null);

  const [selected, setSelected] = useState<Announcement | null>(null);
  const [form, setForm] = useState(emptyForm);

  const formRef = useRef<HTMLFormElement>(null);

  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changingStatus, setChangingStatus] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // -----------------------------------
  // Fetch announcements from API
  // -----------------------------------

  useEffect(() => {
    async function loadAnnouncements() {
      try {
        setLoading(true);
        setError("");

        const data = await getAnnouncements();

        setAnnouncements(data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load announcements"
        );
      } finally {
        setLoading(false);
      }
    }

    loadAnnouncements();
  }, []);

  // -----------------------------------
  // Filter announcements
  // -----------------------------------

  const filteredAnnouncements = useMemo(() => {
    return announcements.filter((item) => {
      const query = search.toLowerCase();

      const matchesSearch =
        item.title.toLowerCase().includes(query) ||
        item.content.toLowerCase().includes(query) ||
        item.author.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "all" || item.status === statusFilter;

      const matchesCategory =
        categoryFilter === "all" || item.category === categoryFilter;

      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [announcements, search, statusFilter, categoryFilter]);

  // -----------------------------------
  // Statistics
  // -----------------------------------

  const publishedCount = announcements.filter(
    (item) => item.status === "published"
  ).length;

  const draftCount = announcements.filter(
    (item) => item.status === "draft"
  ).length;

  const urgentCount = announcements.filter(
    (item) => item.priority === "urgent"
  ).length;

  // -----------------------------------
  // Modal handlers
  // -----------------------------------

  function openAddModal() {
    setForm(emptyForm);
    setSelected(null);
    setError("");
    setSuccess("");
    setModal("add");
  }

  function openEditModal(item: Announcement) {
    setSelected(item);

    setForm({
      title: item.title,
      content: item.content,
      category: item.category,
      priority: item.priority,
    });

    setError("");
    setSuccess("");
    setModal("edit");
  }

  function openDetailsModal(item: Announcement) {
    setSelected(item);
    setError("");
    setModal("details");
  }

  // -----------------------------------
  // Create / Update / Publish
  // -----------------------------------

  async function saveAnnouncement(status: AnnouncementStatus) {
    try {
      setSaving(true);
      setError("");
      setSuccess("");

      // Create new announcement
      if (modal === "add") {
        const newAnnouncement = await createAnnouncement(form);

        // Add the created announcement immediately as draft
        setAnnouncements((previous) => [
          newAnnouncement,
          ...previous.filter((item) => item.id !== newAnnouncement.id),
        ]);

        let finalAnnouncement = newAnnouncement;

        // Publish newly created announcement
        if (status === "published") {
          finalAnnouncement = await updateAnnouncement(newAnnouncement.id, {
            status: "published",
          });

          setAnnouncements((previous) =>
            previous.map((item) =>
              item.id === newAnnouncement.id ? finalAnnouncement : item
            )
          );
        }

        setSuccess(
          status === "published" ? t("publishSuccess") : t("addSuccess")
        );
      }

      // Edit existing announcement
      if (modal === "edit" && selected) {
        const updatedAnnouncement = await updateAnnouncement(selected.id, {
          ...form,
          status,
        });

        setAnnouncements((previous) =>
          previous.map((item) =>
            item.id === selected.id ? updatedAnnouncement : item
          )
        );

        setSelected(updatedAnnouncement);

        setSuccess(
          status === "published" ? t("publishSuccess") : t("editSuccess")
        );
      }

      setModal(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save announcement"
      );
    } finally {
      setSaving(false);
    }
  }

  // -----------------------------------
  // Form submit - Save as draft
  // -----------------------------------

  function handleSaveDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void saveAnnouncement("draft");
  }

  // -----------------------------------
  // Publish / Move to draft
  // -----------------------------------

  async function changeStatus(item: Announcement, status: AnnouncementStatus) {
    try {
      setChangingStatus(true);
      setError("");
      setSuccess("");

      const updatedAnnouncement = await updateAnnouncement(item.id, {
        status,
      });

      setAnnouncements((previous) =>
        previous.map((entry) =>
          entry.id === item.id ? updatedAnnouncement : entry
        )
      );

      setSelected(updatedAnnouncement);

      setSuccess(
        status === "published" ? t("publishSuccess") : t("draftSuccess")
      );

      setModal(null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update announcement status"
      );
    } finally {
      setChangingStatus(false);
    }
  }

  // -----------------------------------
  // Delete announcement
  // -----------------------------------

  async function deleteAnnouncement(item: Announcement) {
    const confirmed = window.confirm(t("deleteConfirmation"));

    if (!confirmed) return;

    try {
      setDeleting(true);
      setError("");
      setSuccess("");

      await deleteAnnouncementApi(item.id);

      setAnnouncements((previous) =>
        previous.filter((entry) => entry.id !== item.id)
      );

      setSuccess(t("deleteSuccess"));
      setModal(null);
      setSelected(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete announcement"
      );
    } finally {
      setDeleting(false);
    }
  }

  // -----------------------------------
  // Category labels
  // -----------------------------------

  function categoryLabel(category: AnnouncementCategory) {
    const labels = {
      general: t("general"),
      rates: t("rates"),
      regulations: t("regulations"),
      events: t("events"),
    };

    return labels[category];
  }

  // -----------------------------------
  // Priority badge
  // -----------------------------------

  function priorityBadge(priority: AnnouncementPriority) {
    const styles = {
      normal: "bg-gray-500/10 text-gray-500",
      important: "bg-amber-500/10 text-amber-600",
      urgent: "bg-red-500/10 text-red-600",
    };

    const labels = {
      normal: t("normal"),
      important: t("important"),
      urgent: t("urgent"),
    };

    return (
      <span
        className={`rounded-full px-3 py-1 text-xs font-medium ${styles[priority]}`}
      >
        {labels[priority]}
      </span>
    );
  }

  // -----------------------------------
  // Format date
  // -----------------------------------

  function formatDate(value: string) {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return value;
    }

    return new Intl.DateTimeFormat(locale === "fa" ? "fa-AF" : "en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(date);
  }

  // -----------------------------------
  // Dashboard statistics
  // -----------------------------------

  const stats = [
    {
      title: t("totalAnnouncements"),
      value: announcements.length,
      icon: Megaphone,
      color: "text-[#b58a35]",
      bg: "bg-[#b58a35]/10",
    },
    {
      title: t("published"),
      value: publishedCount,
      icon: Send,
      color: "text-green-600",
      bg: "bg-green-500/10",
    },
    {
      title: t("drafts"),
      value: draftCount,
      icon: FileText,
      color: "text-blue-600",
      bg: "bg-blue-500/10",
    },
    {
      title: t("urgentAnnouncements"),
      value: urgentCount,
      icon: AlertTriangle,
      color: "text-red-600",
      bg: "bg-red-500/10",
    },
  ];

  // -----------------------------------
  // UI
  // -----------------------------------

  return (
    <div className="space-y-6">
      {/* Heading */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold">{t("title")}</h1>

          <p className="mt-2 text-sm text-[var(--muted)]">{t("description")}</p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#b58a35] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#98712a]"
        >
          <Plus size={18} />
          {t("createAnnouncement")}
        </button>
      </div>

      {/* Success message */}

      {success && (
        <div className="flex items-center justify-between rounded-xl border border-green-500/20 bg-green-500/10 px-4 py-3 text-sm text-green-600">
          <span>{success}</span>

          <button onClick={() => setSuccess("")}>
            <X size={17} />
          </button>
        </div>
      )}

      {/* Error message */}

      {error && (
        <div className="flex items-center justify-between rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-600">
          <span>{error}</span>

          <button onClick={() => setError("")}>
            <X size={17} />
          </button>
        </div>
      )}

      {/* Statistics */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-[var(--muted)]">{item.title}</p>

                  <h2 className="mt-3 text-2xl font-bold">{item.value}</h2>
                </div>

                <div className={`rounded-xl p-3 ${item.bg}`}>
                  <Icon size={23} className={item.color} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Announcements */}

      <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)]">
        <div className="flex flex-col justify-between gap-4 border-b border-[var(--border)] p-5 xl:flex-row xl:items-center">
          <div>
            <h2 className="font-bold">{t("announcementList")}</h2>

            <p className="mt-1 text-xs text-[var(--muted)]">
              {t("announcementListDescription")}
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            {/* Search */}

            <div className="relative">
              <Search
                size={17}
                className={`absolute top-1/2 -translate-y-1/2 text-[var(--muted)] ${
                  isRTL ? "right-3" : "left-3"
                }`}
              />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={t("search")}
                className={`w-full rounded-xl border border-[var(--border)] bg-[var(--background)] py-2.5 text-sm outline-none focus:border-[#b58a35] sm:w-64 ${
                  isRTL ? "pr-10 pl-3" : "pl-10 pr-3"
                }`}
              />
            </div>

            {/* Status filter */}

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2.5 text-sm outline-none"
            >
              <option value="all">{t("allStatuses")}</option>
              <option value="published">{t("published")}</option>
              <option value="draft">{t("drafts")}</option>
            </select>

            {/* Category filter */}

            <select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
              className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2.5 text-sm outline-none"
            >
              <option value="all">{t("allCategories")}</option>
              <option value="general">{t("general")}</option>
              <option value="rates">{t("rates")}</option>
              <option value="regulations">{t("regulations")}</option>
              <option value="events">{t("events")}</option>
            </select>
          </div>
        </div>

        {/* Announcement list */}

        <div className="divide-y divide-[var(--border)]">
          {loading ? (
            <div className="px-5 py-14 text-center text-sm text-[var(--muted)]">
              {t("loading")}
            </div>
          ) : (
            <>
              {filteredAnnouncements.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-4 p-5 transition hover:bg-[var(--hover)] lg:flex-row lg:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <div className="mb-3 flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[#b58a35]/10 px-3 py-1 text-xs font-medium text-[#b58a35]">
                        {categoryLabel(item.category)}
                      </span>

                      {priorityBadge(item.priority)}

                      <span
                        className={`rounded-full px-3 py-1 text-xs ${
                          item.status === "published"
                            ? "bg-green-500/10 text-green-600"
                            : "bg-blue-500/10 text-blue-600"
                        }`}
                      >
                        {item.status === "published"
                          ? t("published")
                          : t("drafts")}
                      </span>
                    </div>

                    <h3 className="font-bold">{item.title}</h3>

                    <p className="mt-2 line-clamp-2 text-sm leading-7 text-[var(--muted)]">
                      {item.content}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-[var(--muted)]">
                      <span className="flex items-center gap-1.5">
                        <CalendarDays size={14} />
                        {formatDate(item.date)}
                      </span>

                      <span>{item.author}</span>
                    </div>
                  </div>

                  {/* Actions */}

                  <div className="flex items-center gap-2">
                    <button
                      title={t("details")}
                      onClick={() => openDetailsModal(item)}
                      className="rounded-lg p-2 text-blue-500 hover:bg-blue-500/10"
                    >
                      <Eye size={17} />
                    </button>

                    <button
                      title={t("edit")}
                      onClick={() => openEditModal(item)}
                      className="rounded-lg p-2 text-[#b58a35] hover:bg-[#b58a35]/10"
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      title={t("delete")}
                      disabled={deleting}
                      onClick={() => deleteAnnouncement(item)}
                      className="rounded-lg p-2 text-red-500 hover:bg-red-500/10 disabled:opacity-50"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
              ))}

              {filteredAnnouncements.length === 0 && (
                <div className="px-5 py-14 text-center text-sm text-[var(--muted)]">
                  {t("noResults")}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Add / Edit Modal */}

      {(modal === "add" || modal === "edit") && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-lg font-bold">
                {modal === "add"
                  ? t("createAnnouncement")
                  : t("editAnnouncement")}
              </h2>

              <button
                onClick={() => setModal(null)}
                disabled={saving}
                className="rounded-lg p-2 hover:bg-[var(--hover)]"
              >
                <X size={19} />
              </button>
            </div>

            <form
              ref={formRef}
              onSubmit={handleSaveDraft}
              className="space-y-4"
            >
              {/* Title */}

              <div>
                <label className="mb-2 block text-sm font-medium">
                  {t("announcementTitle")}
                </label>

                <input
                  required
                  value={form.title}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      title: event.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm outline-none focus:border-[#b58a35]"
                />
              </div>

              {/* Content */}

              <div>
                <label className="mb-2 block text-sm font-medium">
                  {t("content")}
                </label>

                <textarea
                  required
                  rows={5}
                  value={form.content}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      content: event.target.value,
                    }))
                  }
                  className="w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm leading-7 outline-none focus:border-[#b58a35]"
                />
              </div>

              {/* Category and priority */}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium">
                    {t("category")}
                  </label>

                  <select
                    value={form.category}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        category: event.target.value as AnnouncementCategory,
                      }))
                    }
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm outline-none"
                  >
                    <option value="general">{t("general")}</option>
                    <option value="rates">{t("rates")}</option>
                    <option value="regulations">{t("regulations")}</option>
                    <option value="events">{t("events")}</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    {t("priority")}
                  </label>

                  <select
                    value={form.priority}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        priority: event.target.value as AnnouncementPriority,
                      }))
                    }
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm outline-none"
                  >
                    <option value="normal">{t("normal")}</option>
                    <option value="important">{t("important")}</option>
                    <option value="urgent">{t("urgent")}</option>
                  </select>
                </div>
              </div>

              {/* Form actions */}

              <div className="flex flex-col gap-3 pt-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setModal(null)}
                  disabled={saving}
                  className="flex-1 rounded-xl border border-[var(--border)] py-3 text-sm disabled:opacity-50"
                >
                  {t("cancel")}
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 rounded-xl border border-[var(--border)] py-3 text-sm font-semibold disabled:opacity-50"
                >
                  {saving ? t("saving") : t("saveDraft")}
                </button>

                <button
                  type="button"
                  disabled={saving}
                  onClick={() => {
                    if (!formRef.current?.reportValidity()) return;

                    void saveAnnouncement("published");
                  }}
                  className="flex-1 rounded-xl bg-green-600 py-3 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                >
                  <span className="flex items-center justify-center gap-2">
                    <Send size={16} />
                    {saving ? t("publishing") : t("publishNow")}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Details Modal */}

      {modal === "details" && selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-lg font-bold">{t("announcementDetails")}</h2>

              <button
                onClick={() => setModal(null)}
                className="rounded-lg p-2 hover:bg-[var(--hover)]"
              >
                <X size={19} />
              </button>
            </div>

            {/* Badges */}

            <div className="mb-4 flex flex-wrap gap-2">
              <span className="rounded-full bg-[#b58a35]/10 px-3 py-1 text-xs text-[#b58a35]">
                {categoryLabel(selected.category)}
              </span>

              {priorityBadge(selected.priority)}

              <span
                className={`rounded-full px-3 py-1 text-xs ${
                  selected.status === "published"
                    ? "bg-green-500/10 text-green-600"
                    : "bg-blue-500/10 text-blue-600"
                }`}
              >
                {selected.status === "published" ? t("published") : t("drafts")}
              </span>
            </div>

            {/* Announcement content */}

            <h3 className="text-xl font-bold">{selected.title}</h3>

            <p className="mt-4 whitespace-pre-wrap text-sm leading-8 text-[var(--muted)]">
              {selected.content}
            </p>

            {/* Metadata */}

            <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-[var(--border)] pt-4 text-xs text-[var(--muted)]">
              <span className="flex items-center gap-2">
                <CalendarDays size={15} />
                {formatDate(selected.date)}
              </span>

              <span>{selected.author}</span>
            </div>

            {/* Actions */}

            <div className="mt-6 flex flex-wrap gap-3">
              {selected.status === "draft" ? (
                <button
                  disabled={changingStatus}
                  onClick={() => changeStatus(selected, "published")}
                  className="flex-1 rounded-xl bg-green-600 px-4 py-3 text-sm font-semibold text-white disabled:opacity-50"
                >
                  <span className="inline-flex items-center justify-center gap-2">
                    <Send size={16} />
                    {changingStatus ? t("changingStatus") : t("publishNow")}
                  </span>
                </button>
              ) : (
                <button
                  disabled={changingStatus}
                  onClick={() => changeStatus(selected, "draft")}
                  className="flex-1 rounded-xl border border-[var(--border)] px-4 py-3 text-sm disabled:opacity-50"
                >
                  {changingStatus ? t("changingStatus") : t("moveToDraft")}
                </button>
              )}

              <button
                onClick={() => openEditModal(selected)}
                className="flex-1 rounded-xl bg-[#b58a35] px-4 py-3 text-sm font-semibold text-white"
              >
                {t("edit")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
