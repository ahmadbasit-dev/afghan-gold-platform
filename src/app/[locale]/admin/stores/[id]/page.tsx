
import { Suspense } from "react";

import DashboardLayout from "@/components/dashboard/DashboardLayout";
import StoreDetails from "@/components/stores/StoreDetails";

interface Props {
  params: Promise<{ id: string }>;
}

async function StoreDetailsContent({ params }: Props) {
  const { id } = await params;

  return <StoreDetails id={id} />;
}

export default function StoreDetailsRoute({ params }: Props) {
  return (
    <DashboardLayout>
      <Suspense
        fallback={
          <div className="p-6 text-center text-gray-400">
            Loading store details...
          </div>
        }
      >
        <StoreDetailsContent params={params} />
      </Suspense>
    </DashboardLayout>
  );
}
