
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import StoreForm from "@/components/stores/StoreForm";

export default function NewStoreRoute() {
  return (
    <DashboardLayout>
      <StoreForm mode="create" />
    </DashboardLayout>
  );
}
