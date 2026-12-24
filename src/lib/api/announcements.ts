
import type {
  Announcement,
  AnnouncementApiItem,
  AnnouncementApiResponse,
  AnnouncementCategory,
  AnnouncementForm,
  AnnouncementPriority,
  AnnouncementStatus,
  SingleAnnouncementApiResponse,
} from "@/types/announcements";

const API_URL = "/api/announcements";

function mapAnnouncement(item: AnnouncementApiItem): Announcement {
  return {
    id: item.id,
    title: item.title,
    content: item.content,
    category: item.category.toLowerCase() as AnnouncementCategory,
    priority: item.priority.toLowerCase() as AnnouncementPriority,
    status: item.status.toLowerCase() as AnnouncementStatus,
    date: item.createdAt,
    author: item.author.name,
  };
}

async function parseResponse<T>(response: Response): Promise<T> {
  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "An unexpected server error occurred",
    );
  }

  return result as T;
}

function toApiForm(form: AnnouncementForm) {
  return {
    title: form.title,
    content: form.content,
    category: form.category.toUpperCase(),
    priority: form.priority.toUpperCase(),
  };
}

// GET: Fetch announcements
export async function getAnnouncements(): Promise<Announcement[]> {
  const response = await fetch(API_URL, {
    method: "GET",
    cache: "no-store",
  });

  const result = await parseResponse<AnnouncementApiResponse>(response);

  return (result.data ?? []).map(mapAnnouncement);
}

// POST: Create announcement
export async function createAnnouncement(
  form: AnnouncementForm,
): Promise<Announcement> {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(toApiForm(form)),
  });

  const result =
    await parseResponse<SingleAnnouncementApiResponse>(response);

  if (!result.data) {
    throw new Error("Announcement data was not returned");
  }

  return mapAnnouncement(result.data);
}

// PATCH: Update announcement
export async function updateAnnouncement(
  id: string,
  data: Partial<AnnouncementForm> & {
    status?: AnnouncementStatus;
  },
): Promise<Announcement> {
  const payload: Record<string, string> = {};

  if (data.title !== undefined) payload.title = data.title;
  if (data.content !== undefined) payload.content = data.content;

  if (data.category !== undefined) {
    payload.category = data.category.toUpperCase();
  }

  if (data.priority !== undefined) {
    payload.priority = data.priority.toUpperCase();
  }

  if (data.status !== undefined) {
    payload.status = data.status.toUpperCase();
  }

  const response = await fetch(`${API_URL}/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const result =
    await parseResponse<SingleAnnouncementApiResponse>(response);

  if (!result.data) {
    throw new Error("Updated announcement data was not returned");
  }

  return mapAnnouncement(result.data);
}

// DELETE: Remove announcement
export async function deleteAnnouncement(id: string): Promise<void> {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
  });

  await parseResponse<{ success: boolean; message?: string }>(response);
}
