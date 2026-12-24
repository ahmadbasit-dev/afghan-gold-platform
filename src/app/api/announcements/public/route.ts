import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { AnnouncementStatus } from "@/generated/prisma/client";

export async function GET() {
  try {
    const announcements = await prisma.announcement.findMany({
      where: {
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
      orderBy: {
        publishedAt: "desc",
      },
      take: 20,
    });

    return NextResponse.json(
      {
        success: true,
        count: announcements.length,
        data: announcements,
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    console.error("Public Announcements API Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch announcements",
      },
      { status: 500 }
    );
  }
}
