import DashboardLayout from "@/components/dashboard/DashboardLayout";
import GoldRatesManager from "@/components/dashboard/GoldRatesManager";
import StatisticsCards from "@/components/dashboard/StatisticsCards";
import GoldPriceChart from "@/components/dashboard/GoldPriceChart";

import { getTranslations, setRequestLocale } from "next-intl/server";
import { Clock } from "lucide-react";

export default async function DashboardPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("Dashboard");

  return (
    <DashboardLayout>
      <div className="space-y-2">
        <h1 className="text-2xl font-bold sm:text-3xl">{t("title")}</h1>

        <p className="text-sm text-[var(--muted)]">{t("description")}</p>
      </div>

      <GoldRatesManager />

      <StatisticsCards />

      <GoldPriceChart />

      <div className="mt-6 flex items-center gap-2 text-xs text-[var(--muted)]">
        <Clock size={15} />
        <span>
           {t("lastUpdate")}: {t("demoData")}
        </span>
      </div>
    </DashboardLayout>
  );
}
