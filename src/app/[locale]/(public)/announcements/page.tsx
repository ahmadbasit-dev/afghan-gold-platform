
"use client";

import { useEffect, useState } from "react";
import { useLocale } from "next-intl";
import Link from "next/link";

interface Announcement {
  id: string;
  title: string;
  content: string;
  category: string;
  priority: string;
  publishedAt: string;
}

interface AnnouncementsResponse {
  success: boolean;
  count: number;
  data: Announcement[];
  message?: string;
}

export default function AnnouncementsPage() {
  const locale = useLocale();
  const isRTL = locale === "fa";

  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;

    async function fetchAnnouncements() {
      try {
        const response = await fetch("/api/announcements/public", {
          cache: "no-store",
        });

        const result: AnnouncementsResponse = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to fetch announcements");
        }

        if (active) {
          setAnnouncements(result.data);
          setError(false);
        }
      } catch {
        if (active) {
          setError(true);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchAnnouncements();

    return () => {
      active = false;
    };
  }, []);

  const formatDate = (date: string) =>
    new Intl.DateTimeFormat(locale === "fa" ? "fa-AF" : "en-US", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(date));

  const formatLabel = (value: string) =>
    value
      .toLowerCase()
      .replaceAll("_", " ")
      .replace(/\b\w/g, (char) => char.toUpperCase());

  return (
    <main className="min-h-screen bg-[#080b0a] px-5 py-20 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className={`mb-14 ${isRTL ? "text-right" : "text-left"}`}>
          <p className="mb-3 text-xs font-semibold tracking-[0.25em] text-[#c9a45c]">
            {isRTL ? "اطلاعیه‌های رسمی اتحادیه" : "OFFICIAL UNION ANNOUNCEMENTS"}
          </p>

          <h1 className="text-3xl font-bold text-white sm:text-5xl">
            {isRTL ? "اخبار و اعلامیه‌ها" : "News & Announcements"}
          </h1>

          <p className="mt-5 max-w-2xl text-sm leading-8 text-gray-400">
            {isRTL
              ? "آخرین اطلاعیه‌ها، تصمیمات و خبرهای رسمی اتحادیه زرگران افغانستان."
              : "The latest official announcements, decisions, and news from the Afghan Gold & Jewelry Union."}
          </p>
        </div>

        {/* Loading */}
        {loading && (
          <div className="grid gap-6 md:grid-cols-2">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-64 animate-pulse rounded-2xl border border-white/10 bg-white/[0.03]"
              />
            ))}
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-10 text-center text-red-300">
            {isRTL
              ? "دریافت اعلامیه‌ها با مشکل مواجه شد."
              : "Unable to load announcements."}
          </div>
        )}

        {/* Empty */}
        {!loading && !error && announcements.length === 0 && (
          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-14 text-center">
            <div className="mb-5 text-4xl text-[#c9a45c]">✦</div>

            <h2 className="text-xl font-semibold text-white">
              {isRTL ? "اعلامیه‌ای موجود نیست" : "No Announcements Yet"}
            </h2>

            <p className="mt-3 text-sm text-gray-500">
              {isRTL
                ? "به‌محض نشر اعلامیه جدید، در این بخش نمایش داده خواهد شد."
                : "New announcements will appear here once published."}
            </p>
          </div>
        )}

        {/* Announcements */}
        {!loading && !error && announcements.length > 0 && (
          <div className="grid gap-6 md:grid-cols-2">
            {announcements.map((announcement) => (
             <Link
  key={announcement.id}
  href={`/announcements/${announcement.id}`}
  className="group block rounded-2xl border border-white/10 bg-gradient-to-br from-[#171a16] to-[#0b0e0c] p-7 transition duration-300 hover:-translate-y-1 hover:border-[#c9a45c]/40"
>
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                  <span className="rounded-lg border border-[#c9a45c]/20 bg-[#c9a45c]/10 px-3 py-1.5 text-xs font-semibold text-[#d8b56d]">
                    {formatLabel(announcement.category)}
                  </span>

                  <span className="text-xs text-gray-500">
                    {formatDate(announcement.publishedAt)}
                  </span>
                </div>

                <h2 className={`text-xl font-bold leading-9 text-white transition group-hover:text-[#d8b56d] ${isRTL ? "text-right" : "text-left"}`}>
                  {announcement.title}
                </h2>

                <p className={`mt-5 whitespace-pre-line break-words text-sm leading-8 text-gray-400 ${isRTL ? "text-right" : "text-left"}`}>
                  {announcement.content}
                </p>

                <div className="mt-7 flex items-center justify-between border-t border-white/10 pt-5">
                  <span className="text-xs text-gray-500">
                    {isRTL ? "اولویت:" : "Priority:"}
                    {" "}
                    <span className="text-[#d8b56d]">
                      {formatLabel(announcement.priority)}
                    </span>
                  </span>

                  <span className="flex items-center gap-2 text-xs text-emerald-400">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    {isRTL ? "منتشرشده" : "Published"}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}

      </div>
    </main>
  );
}
