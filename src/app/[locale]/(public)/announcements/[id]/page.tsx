"use client";

import { Suspense, useEffect, useState } from "react";
import { useLocale } from "next-intl";
import { useParams } from "next/navigation";
import Link from "next/link";

interface Announcement {
  id: string;
  title: string;
  content: string;
  category: string;
  priority: string;
  publishedAt: string;
}

interface AnnouncementResponse {
  success: boolean;
  data?: Announcement;
  message?: string;
}

function AnnouncementDetailsContent() {
  const locale = useLocale();
  const params = useParams<{ id: string }>();

  const id = params.id;
  const isRTL = locale === "fa";

  const [announcement, setAnnouncement] = useState<Announcement | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let active = true;

    async function fetchAnnouncement() {
      try {
        const response = await fetch(
          `/api/announcements/public/${encodeURIComponent(id)}`,
          { cache: "no-store" }
        );

        const result: AnnouncementResponse = await response.json();

        if (response.status === 404) {
          if (active) setNotFound(true);
          return;
        }

        if (!response.ok || !result.success || !result.data) {
          throw new Error(result.message || "Failed to fetch announcement");
        }

        if (active) {
          setAnnouncement(result.data);
          setError(false);
        }
      } catch {
        if (active) setError(true);
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchAnnouncement();

    return () => {
      active = false;
    };
  }, [id]);

  const formatDate = (date: string) =>
    new Intl.DateTimeFormat(locale === "fa" ? "fa-AF" : "en-US", {
      dateStyle: "long",
      timeStyle: "short",
    }).format(new Date(date));

  const formatLabel = (value: string) =>
    value
      .toLowerCase()
      .replaceAll("_", " ")
      .replace(/\b\w/g, (char) => char.toUpperCase());

  return (
    <main className="min-h-screen bg-[#080b0a] px-5 py-16 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <Link
          href={`/${locale}/announcements`}
          className="inline-flex items-center gap-2 text-sm text-[#d8b56d] transition hover:text-white"
        >
          <span>{isRTL ? "→" : "←"}</span>
          {isRTL ? "بازگشت به اعلامیه‌ها" : "Back to Announcements"}
        </Link>

        {loading && (
          <div className="mt-10 animate-pulse rounded-3xl border border-white/10 bg-white/[0.03] p-10">
            <div className="h-5 w-32 rounded bg-white/10" />
            <div className="mt-8 h-10 w-3/4 rounded bg-white/10" />
            <div className="mt-8 h-4 w-full rounded bg-white/10" />
            <div className="mt-3 h-4 w-full rounded bg-white/10" />
            <div className="mt-3 h-4 w-2/3 rounded bg-white/10" />
          </div>
        )}

        {!loading && notFound && (
          <div className="mt-10 rounded-2xl border border-white/10 p-12 text-center">
            <h1 className="text-2xl font-bold text-white">
              {isRTL ? "اعلامیه پیدا نشد" : "Announcement Not Found"}
            </h1>
            <p className="mt-4 text-sm text-gray-400">
              {isRTL
                ? "این اعلامیه وجود ندارد یا دیگر منتشرشده نیست."
                : "This announcement does not exist or is no longer published."}
            </p>
          </div>
        )}

        {!loading && error && (
          <div className="mt-10 rounded-2xl border border-red-500/20 bg-red-500/5 p-10 text-center text-red-300">
            {isRTL
              ? "دریافت اطلاعات اعلامیه با مشکل مواجه شد."
              : "Unable to load announcement details."}
          </div>
        )}

        {!loading && !error && !notFound && announcement && (
          <article className="mt-10 overflow-hidden rounded-3xl border border-[#c9a45c]/20 bg-gradient-to-br from-[#171a16] to-[#0b0e0c]">
            <div className="border-b border-white/10 p-7 sm:p-10">
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-lg border border-[#c9a45c]/20 bg-[#c9a45c]/10 px-3 py-1.5 text-xs font-semibold text-[#d8b56d]">
                  {formatLabel(announcement.category)}
                </span>

                <span className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 px-3 py-1.5 text-xs text-emerald-400">
                  {isRTL ? "منتشرشده" : "Published"}
                </span>
              </div>

              <h1
                className={`mt-8 text-2xl font-bold leading-relaxed text-white sm:text-4xl ${
                  isRTL ? "text-right" : "text-left"
                }`}
              >
                {announcement.title}
              </h1>

              <div
                className={`mt-6 flex flex-wrap gap-5 text-xs text-gray-500 ${
                  isRTL ? "justify-start" : "justify-start"
                }`}
              >
                <span>
                  {isRTL ? "تاریخ نشر:" : "Published:"}{" "}
                  <span className="text-[#d8b56d]">
                    {formatDate(announcement.publishedAt)}
                  </span>
                </span>

                <span>
                  {isRTL ? "اولویت:" : "Priority:"}{" "}
                  <span className="text-[#d8b56d]">
                    {formatLabel(announcement.priority)}
                  </span>
                </span>
              </div>
            </div>

            <div
              className={`p-7 sm:p-10 ${isRTL ? "text-right" : "text-left"}`}
            >
              <p className="whitespace-pre-line break-words text-sm leading-10 text-gray-300 sm:text-base">
                {announcement.content}
              </p>
            </div>

            <div className="border-t border-white/10 px-7 py-5 sm:px-10">
              <p className="text-xs text-gray-500">
                {isRTL
                  ? "اتحادیه زرگران افغانستان | مرجع رسمی اطلاع‌رسانی"
                  : "Afghan Gold & Jewelry Union | Official Information"}
              </p>
            </div>
          </article>
        )}
      </div>
    </main>
  );
}


export default function AnnouncementDetailsPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#080b0a] px-5 py-16 lg:px-8">
          <div className="mx-auto max-w-4xl animate-pulse rounded-3xl border border-white/10 bg-white/[0.03] p-10">
            <div className="h-5 w-32 rounded bg-white/10" />
            <div className="mt-8 h-10 w-3/4 rounded bg-white/10" />
            <div className="mt-8 h-4 w-full rounded bg-white/10" />
            <div className="mt-3 h-4 w-2/3 rounded bg-white/10" />
          </div>
        </main>
      }
    >
      <AnnouncementDetailsContent />
    </Suspense>
  );
}
