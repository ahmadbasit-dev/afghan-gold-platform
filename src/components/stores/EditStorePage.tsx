"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Loader2 } from "lucide-react";
import StoreStatusToggle from "./StoreStatusToggle";
import StoreForm from "./StoreForm";
import type { JewelryStore, StoreApiResponse } from "@/types/store";

interface Props {
  id: string;
}

export default function EditStorePage({ id }: Props) {
  const t = useTranslations("Stores");

  const [store, setStore] = useState<JewelryStore | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function getStore() {
      try {
        const response = await fetch(`/api/stores/${id}`);
        const result = (await response.json()) as StoreApiResponse;

        if (!response.ok) {
          throw new Error(result.message || t("loadError"));
        }

        setStore(result.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : t("loadError"));
      } finally {
        setLoading(false);
      }
    }

    getStore();
  }, [id, t]);

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <Loader2 className="animate-spin text-[#b58a35]" size={30} />
      </div>
    );
  }

  if (error || !store) {
    return (
      <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-5 text-sm text-red-500">
        {error || t("loadError")}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-10">
      <StoreStatusToggle storeId={store.id} initialStatus={store.isActive} />

      <StoreForm mode="edit" initialData={store} />
    </div>
  );
}
