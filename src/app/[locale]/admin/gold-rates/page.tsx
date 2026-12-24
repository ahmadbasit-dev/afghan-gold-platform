import DashboardLayout from "@/components/dashboard/DashboardLayout";
import GoldRatesPage from "@/components/gold-rates/GoldRatesPage";

export default function GoldRatesRoute() {
  return (
    <DashboardLayout>
      <GoldRatesPage />
    </DashboardLayout>
  );
}