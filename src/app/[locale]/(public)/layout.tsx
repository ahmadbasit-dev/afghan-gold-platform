import type { ReactNode } from "react";
import { setRequestLocale } from "next-intl/server";

import PublicHeader from "@/components/public/PublicHeader";
import PublicFooter from "@/components/public/PublicFooter";

interface PublicLayoutProps {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

export default async function PublicLayout({
  children,
  params,
}: PublicLayoutProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <div className="public-site min-h-screen bg-[#080b0a] text-white">
      <PublicHeader />

      <main className="min-h-[70vh]">{children}</main>

      <PublicFooter locale={locale} />
    </div>
  );
}
