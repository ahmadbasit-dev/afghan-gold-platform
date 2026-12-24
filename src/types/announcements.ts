export type AnnouncementStatus = "published" | "draft";

export type AnnouncementPriority = "normal" | "important" | "urgent";

export type AnnouncementCategory =
  | "general"
  | "rates"
  | "regulations"
  | "events";

// Shape used by the frontend
export interface Announcement {
  id: string;
  title: string;
  content: string;
  category: AnnouncementCategory;
  priority: AnnouncementPriority;
  status: AnnouncementStatus;
  date: string;
  author: string;
}

// Form data used when creating or editing
export interface AnnouncementForm {
  title: string;
  content: string;
  category: AnnouncementCategory;
  priority: AnnouncementPriority;
}

// Shape returned by the backend API
export interface AnnouncementApiItem {
  id: string;
  title: string;
  content: string;
  category: "GENERAL" | "RATES" | "REGULATIONS" | "EVENTS";
  priority: "NORMAL" | "IMPORTANT" | "URGENT";
  status: "DRAFT" | "PUBLISHED";
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  author: {
    id: string;
    name: string;
  };
}

export interface AnnouncementApiResponse {
  success: boolean;
  count?: number;
  message?: string;
  data?: AnnouncementApiItem[];
}

export interface SingleAnnouncementApiResponse {
  success: boolean;
  message?: string;
  data?: AnnouncementApiItem;
}

export const emptyForm: AnnouncementForm = {
  title: "",
  content: "",
  category: "general",
  priority: "normal",
};
