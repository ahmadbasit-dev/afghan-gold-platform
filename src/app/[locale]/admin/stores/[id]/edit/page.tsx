
import { Suspense } from "react";

import DashboardLayout from "@/components/dashboard/DashboardLayout";
import EditStorePage from "@/components/stores/EditStorePage";

interface Props {
  params: Promise<{ id: string }>;
}

async function EditStoreContent({ params }: Props) {
  const { id } = await params;

  return <EditStorePage id={id} />;
}

export default function EditStoreRoute({ params }: Props) {
  return (
    <DashboardLayout>
      <Suspense
        fallback={
          <div className="p-6 text-center text-gray-400">
            Loading store...
          </div>
        }
      >
        <EditStoreContent params={params} />
      </Suspense>
    </DashboardLayout>
  );
}
