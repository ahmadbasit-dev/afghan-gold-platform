import { NextRequest, NextResponse } from "next/server";
import { unstable_rethrow } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { getPermissionSession } from "@/lib/auth-guard";
import { PERMISSIONS } from "@/lib/permissions";
import {
  AnnouncementStatus,
  PublicationStatus,
} from "@/generated/prisma/client";

type ReportPeriod = "3months" | "6months" | "12months";

function getPeriod(value: string | null): ReportPeriod {
  if (value === "3months" || value === "12months") {
    return value;
  }

  return "6months";
}

function getMonthStart(date: Date) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1));
}

function getMonthKey(date: Date) {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(
    2,
    "0"
  )}`;
}

export async function GET(request: NextRequest) {
  try {
    // Permission check
    const session = await getPermissionSession(
      request,
      PERMISSIONS.REPORTS_VIEW
    );

    if (!session) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized: Admin access required",
        },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);

    const period = getPeriod(searchParams.get("period"));
    const monthsCount = Number(period.replace("months", ""));

    const now = new Date();
    const currentMonth = getMonthStart(now);

    const startDate = new Date(
      Date.UTC(
        currentMonth.getUTCFullYear(),
        currentMonth.getUTCMonth() - monthsCount + 1,
        1
      )
    );

    const previousPeriodStart = new Date(
      Date.UTC(
        startDate.getUTCFullYear(),
        startDate.getUTCMonth() - monthsCount,
        1
      )
    );

    // 1. General statistics
    const [
      totalStores,
      activeStores,
      totalUsers,
      activeUsers,
      totalAnnouncements,
      publishedAnnouncements,
      draftAnnouncements,
    ] = await Promise.all([
      prisma.store.count(),

      prisma.store.count({
        where: { isActive: true },
      }),

      prisma.user.count(),

      prisma.user.count({
        where: {
          isActive: true,
          banned: false,
        },
      }),

      prisma.announcement.count(),

      prisma.announcement.count({
        where: { status: AnnouncementStatus.PUBLISHED },
      }),

      prisma.announcement.count({
        where: { status: AnnouncementStatus.DRAFT },
      }),
    ]);

    // 2. Store status
    const inactiveStores = totalStores - activeStores;

    const storeStatus = [
      {
        status: "ACTIVE",
        value: activeStores,
      },
      {
        status: "INACTIVE",
        value: inactiveStores,
      },
    ];

    // 3. Monthly growth
    const [stores, users, announcements] = await Promise.all([
      prisma.store.findMany({
        where: {
          createdAt: {
            gte: startDate,
            lt: new Date(
              Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1)
            ),
          },
        },
        select: {
          createdAt: true,
        },
      }),

      prisma.user.findMany({
        where: {
          createdAt: {
            gte: startDate,
            lt: new Date(
              Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1)
            ),
          },
        },
        select: {
          createdAt: true,
        },
      }),

      prisma.announcement.findMany({
        where: {
          createdAt: {
            gte: startDate,
            lt: new Date(
              Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1)
            ),
          },
        },
        select: {
          createdAt: true,
        },
      }),
    ]);

    const monthlyGrowth = Array.from({ length: monthsCount }, (_, index) => {
      const month = new Date(
        Date.UTC(startDate.getUTCFullYear(), startDate.getUTCMonth() + index, 1)
      );

      const key = getMonthKey(month);

      return {
        month: key,

        stores: stores.filter((item) => getMonthKey(item.createdAt) === key)
          .length,

        users: users.filter((item) => getMonthKey(item.createdAt) === key)
          .length,

        announcements: announcements.filter(
          (item) => getMonthKey(item.createdAt) === key
        ).length,
      };
    });

    // 4. Previous period statistics
    const [previousStores, previousUsers, previousAnnouncements] =
      await Promise.all([
        prisma.store.count({
          where: {
            createdAt: {
              gte: previousPeriodStart,
              lt: startDate,
            },
          },
        }),

        prisma.user.count({
          where: {
            createdAt: {
              gte: previousPeriodStart,
              lt: startDate,
            },
          },
        }),

        prisma.announcement.count({
          where: {
            createdAt: {
              gte: previousPeriodStart,
              lt: startDate,
            },
          },
        }),
      ]);

    // 5. Published gold rate history
    const ratePublications = await prisma.ratePublication.findMany({
      where: {
        status: PublicationStatus.PUBLISHED,
        publishedAt: {
          not: null,
        },
      },
      orderBy: {
        publishedAt: "desc",
      },
      take: 50,
      select: {
        id: true,
        publishedAt: true,
        note: true,
        rates: {
          select: {
            karat: true,
            pricePerGram: true,
            currency: true,
          },
          orderBy: {
            karat: "asc",
          },
        },
      },
    });

    const rateHistory = ratePublications.map((publication) => ({
      id: publication.id,
      publishedAt: publication.publishedAt,
      note: publication.note,
      rates: publication.rates.map((rate) => ({
        karat: rate.karat,
        pricePerGram: Number(rate.pricePerGram),
        currency: rate.currency,
      })),
    }));

    // 6. Response
    return NextResponse.json({
      success: true,
      data: {
        period,

        stats: {
          totalStores,
          activeStores,
          inactiveStores,

          totalUsers,
          activeUsers,
          inactiveUsers: totalUsers - activeUsers,

          totalAnnouncements,
          publishedAnnouncements,
          draftAnnouncements,
        },

        monthlyGrowth,

        storeStatus,

        announcementStats: {
          total: totalAnnouncements,
          published: publishedAnnouncements,
          draft: draftAnnouncements,
        },

        rateHistory,

        previousPeriod: {
          stores: previousStores,
          users: previousUsers,
          announcements: previousAnnouncements,
        },

        generatedAt: now,
      },
    });
  } catch (error) {
    unstable_rethrow(error);
    console.error("GET /api/admin/reports error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to generate reports",
      },
      { status: 500 }
    );
  }
}
