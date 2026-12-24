
import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { AnnouncementStatus } from "@/generated/prisma/client";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        {
          success: false,
          message: "Announcement ID is required",
        },
        { status: 400 }
      );
    }

    const announcement = await prisma.announcement.findFirst({
      where: {
        id,
        status: AnnouncementStatus.PUBLISHED,
        publishedAt: {
          not: null,
        },
      },
      select: {
        id: true,
        title: true,
        content: true,
        category: true,
        priority: true,
        publishedAt: true,
      },
    });

    if (!announcement) {
      return NextResponse.json(
        {
          success: false,
          message: "Announcement not found",
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: announcement,
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    console.error("Public Announcement Detail API Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch announcement",
      },
      { status: 500 }
    );
  }
}
