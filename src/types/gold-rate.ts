export type Purity = "24K" | "22K" | "21K" | "18K";

export type ApiKarat = "KARAT_24" | "KARAT_22" | "KARAT_21" | "KARAT_18";

// مدل مورد استفاده در رابط کاربری
export interface GoldRate {
  id: string;
  purity: Purity;
  price: number;
  previousPrice: number;
  updatedAt: string;
  publisher: string;
}

export interface HistoryRecord {
  id: string;
  date: string;
  prices: Record<Purity, number>;
  publisher: string;
}

// ساختار نرخ طلا که از API دریافت می‌کنیم
export interface ApiGoldRate {
  id: string;
  karat: ApiKarat;
  pricePerGram: string | number;
  currency: string;
}

export interface ApiRatePublication {
  id: string;
  note: string | null;
  publishedAt: string | null;
  rates: ApiGoldRate[];
}

export interface ApiHistoryResponse {
  success: boolean;
  count: number;
  data: ApiRatePublication[];
}

export interface ApiLatestRateResponse {
  success: boolean;
  data?: ApiRatePublication;
  message?: string;
}

// اطلاعات مورد نیاز برای نشر نرخ جدید
export interface PublishRatesInput {
  note?: string;
  rates: {
    karat: ApiKarat;
    pricePerGram: number;
  }[];
}
