import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { getPermissionSession } from "@/lib/auth-guard";
import { PERMISSIONS } from "@/lib/permissions";
import {
  AnnouncementCategory,
  AnnouncementPriority,
  AnnouncementStatus,
} from "@/generated/prisma/client";

const categories = Object.values(AnnouncementCategory);
const priorities = Object.values(AnnouncementPriority);

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

async function readBody(
  request: NextRequest
): Promise<Record<string, unknown> | null> {
  try {
    const body: unknown = await request.json();
    return isObject(body) ? body : null;
  } catch {
    return null;
  }
}

function validateAnnouncement(data: Record<string, unknown>) {
  const title = typeof data.title === "string" ? data.title.trim() : "";
  const content = typeof data.content === "string" ? data.content.trim() : "";

  const category =
    typeof data.category === "string" ? data.category : "GENERAL";

  const priority = typeof data.priority === "string" ? data.priority : "NORMAL";

  if (!title || !content) {
    return { error: "Title and content are required" };
  }

  if (title.length > 200) {
    return { error: "Title must not exceed 200 characters" };
  }

  if (content.length > 20000) {
    return { error: "Content must not exceed 20000 characters" };
  }

  if (!categories.includes(category as AnnouncementCategory)) {
    return { error: "Invalid announcement category" };
  }

  if (!priorities.includes(priority as AnnouncementPriority)) {
    return { error: "Invalid announcement priority" };
  }

  return {
    data: {
      title,
      content,
      category: category as AnnouncementCategory,
      priority: priority as AnnouncementPriority,
    },
  };
}

function handleApiError(error: unknown) {
  console.error("Announcement API error:", error);

  return NextResponse.json(
    {
      success: false,
      message: "Internal server error",
    },
    { status: 500 }
  );
}

// GET: دریافت اطلاعیه‌ها همراه با فیلتر
export async function GET(request: NextRequest) {
  try {
    const session = await getPermissionSession(
      request,
      PERMISSIONS.ANNOUNCEMENTS_VIEW
    );

    if (!session) {
      return NextResponse.json(
        { success: false, message: "Announcement view permission required" },
        { status: 403 }
      );
    }

    const searchParams = request.nextUrl.searchParams;

    const search = searchParams.get("search")?.trim() ?? "";
    const status = searchParams.get("status");
    const category = searchParams.get("category");

    const where = {
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: "insensitive" as const } },
              { content: { contains: search, mode: "insensitive" as const } },
            ],
          }
        : {}),

      ...(status &&
      Object.values(AnnouncementStatus).includes(status as AnnouncementStatus)
        ? { status: status as AnnouncementStatus }
        : {}),

      ...(category && categories.includes(category as AnnouncementCategory)
        ? { category: category as AnnouncementCategory }
        : {}),
    };

    const announcements = await prisma.announcement.findMany({
      where,
      include: {
        author: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({
      success: true,
      count: announcements.length,
      data: announcements,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

// POST: ایجاد اطلاعیه جدید
export async function POST(request: NextRequest) {
  try {
    const session = await getPermissionSession(
      request,
      PERMISSIONS.ANNOUNCEMENTS_CREATE
    );

    if (!session) {
      return NextResponse.json(
        { success: false, message: "Announcement create permission required" },
        { status: 403 }
      );
    }

    const body = await readBody(request);

    if (!body) {
      return NextResponse.json(
        { success: false, message: "Invalid request body" },
        { status: 400 }
      );
    }

    const validation = validateAnnouncement(body);

    if ("error" in validation) {
      return NextResponse.json(
        { success: false, message: validation.error },
        { status: 400 }
      );
    }

    const announcement = await prisma.announcement.create({
      data: {
        ...validation.data,
        status: AnnouncementStatus.DRAFT,
        authorId: session.user.id,
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Announcement created successfully",
        data: announcement,
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
