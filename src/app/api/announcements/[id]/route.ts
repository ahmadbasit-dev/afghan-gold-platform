import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { getPermissionSession } from "@/lib/auth-guard";
import { PERMISSIONS } from "@/lib/permissions";
import {
  AnnouncementCategory,
  AnnouncementPriority,
  AnnouncementStatus,
} from "@/generated/prisma/client";

interface RouteContext {
  params: Promise<{ id: string }>;
}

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
function handleApiError(error: unknown) {
  console.error("Announcement API error:", error);

  return NextResponse.json(
    {
      success: false,
      message:
        process.env.NODE_ENV === "development" && error instanceof Error
          ? error.message
          : "Internal server error",
    },
    { status: 500 }
  );
}

// GET: دریافت جزئیات یک اطلاعیه
export async function GET(request: NextRequest, { params }: RouteContext) {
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

    const { id } = await params;

    const announcement = await prisma.announcement.findUnique({
      where: { id },
      include: {
        author: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    if (!announcement) {
      return NextResponse.json(
        { success: false, message: "Announcement not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: announcement,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

// PATCH: ویرایش اطلاعیه یا تغییر وضعیت انتشار
export async function PATCH(request: NextRequest, { params }: RouteContext) {
  try {
    const session = await getPermissionSession(
      request,
      PERMISSIONS.ANNOUNCEMENTS_UPDATE
    );

    if (!session) {
      return NextResponse.json(
        { success: false, message: "Announcement update permission required" },
        { status: 403 }
      );
    }

    const { id } = await params;

    const body = await readBody(request);

    if (!body) {
      return NextResponse.json(
        { success: false, message: "Invalid request body" },
        { status: 400 }
      );
    }

    const existing = await prisma.announcement.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, message: "Announcement not found" },
        { status: 404 }
      );
    }

    const updateData: {
      title?: string;
      content?: string;
      category?: AnnouncementCategory;
      priority?: AnnouncementPriority;
      status?: AnnouncementStatus;
      publishedAt?: Date | null;
    } = {};

    if (body.title !== undefined) {
      if (typeof body.title !== "string" || !body.title.trim()) {
        return NextResponse.json(
          { success: false, message: "Invalid announcement title" },
          { status: 400 }
        );
      }

      const title = body.title.trim();

      if (title.length > 200) {
        return NextResponse.json(
          { success: false, message: "Title must not exceed 200 characters" },
          { status: 400 }
        );
      }

      updateData.title = title;
    }

    if (body.content !== undefined) {
      if (typeof body.content !== "string" || !body.content.trim()) {
        return NextResponse.json(
          { success: false, message: "Invalid announcement content" },
          { status: 400 }
        );
      }

      const content = body.content.trim();

      if (content.length > 20000) {
        return NextResponse.json(
          {
            success: false,
            message: "Content must not exceed 20000 characters",
          },
          { status: 400 }
        );
      }

      updateData.content = content;
    }

    if (body.category !== undefined) {
      if (
        typeof body.category !== "string" ||
        !Object.values(AnnouncementCategory).includes(
          body.category as AnnouncementCategory
        )
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid announcement category" },
          { status: 400 }
        );
      }

      updateData.category = body.category as AnnouncementCategory;
    }

    if (body.priority !== undefined) {
      if (
        typeof body.priority !== "string" ||
        !Object.values(AnnouncementPriority).includes(
          body.priority as AnnouncementPriority
        )
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid announcement priority" },
          { status: 400 }
        );
      }

      updateData.priority = body.priority as AnnouncementPriority;
    }

    if (body.status !== undefined) {
      if (
        body.status !== AnnouncementStatus.DRAFT &&
        body.status !== AnnouncementStatus.PUBLISHED
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid announcement status" },
          { status: 400 }
        );
      }

      updateData.status = body.status;

      if (body.status === AnnouncementStatus.PUBLISHED) {
        updateData.publishedAt = existing.publishedAt ?? new Date();
      } else {
        updateData.publishedAt = null;
      }
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { success: false, message: "No valid fields provided for update" },
        { status: 400 }
      );
    }

    const announcement = await prisma.announcement.update({
      where: { id },
      data: updateData,
      include: {
        author: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: "Announcement updated successfully",
      data: announcement,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

// DELETE: حذف اطلاعیه
export async function DELETE(request: NextRequest, { params }: RouteContext) {
  try {
    const session = await getPermissionSession(
      request,
      PERMISSIONS.ANNOUNCEMENTS_DELETE
    );

    if (!session) {
      return NextResponse.json(
        { success: false, message: "Announcement delete permission required" },
        { status: 403 }
      );
    }

    const { id } = await params;

    const existing = await prisma.announcement.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, message: "Announcement not found" },
        { status: 404 }
      );
    }

    await prisma.announcement.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      message: "Announcement deleted successfully",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
