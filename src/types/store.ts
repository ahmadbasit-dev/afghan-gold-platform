export interface StorePricingConfig {
  id: string;
  karat: "KARAT_18" | "KARAT_21" | "KARAT_22" | "KARAT_24";
  adjustmentType: "FIXED" | "PERCENTAGE";
  buyAdjustment: string;
  sellAdjustment: string;
  isEnabled: boolean;
  storeId: string;
  createdAt: string;
  updatedAt: string;
}

export interface JewelryStore {
  id: string;
  name: string;
  ownerName: string;
  email: string;
  phone: string;
  websiteUrl: string | null;
  isActive: boolean;
  pricingConfigs?: StorePricingConfig[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateStoreInput {
  name: string;
  ownerName: string;
  email: string;
  phone: string;
  websiteUrl?: string | null;
}

export type UpdateStoreInput = Partial<CreateStoreInput>;

export interface StoresApiResponse {
  success: boolean;
  count?: number;
  data: JewelryStore[] | JewelryStore;
  message?: string;
}

export interface StoreApiResponse {
  success: boolean;
  data: JewelryStore;
  message?: string;
}

export interface StoreStatusInput {
  isActive: boolean;
}
