import { NextRequest, NextResponse } from "next/server";
import { unstable_rethrow } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { getPermissionSession } from "@/lib/auth-guard";
import { PERMISSIONS } from "@/lib/permissions";

function formatKarat(karat: string) {
  return karat.replace("KARAT_", "") + "K";
}

export async function GET(request: NextRequest) {
  try {
    // 1. Check dashboard permission
    const session = await getPermissionSession(
      request,
      PERMISSIONS.DASHBOARD_VIEW
    );

    if (!session) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized: Dashboard access required",
        },
        { status: 403 }
      );
    }

    // 2. Fetch dashboard data in parallel
    const [totalStores, activeStores, totalUsers, publications] =
      await Promise.all([
        prisma.store.count(),

        prisma.store.count({
          where: {
            isActive: true,
          },
        }),

        prisma.user.count(),

        prisma.ratePublication.findMany({
          where: {
            status: "PUBLISHED",
            publishedAt: {
              not: null,
            },
          },
          orderBy: {
            publishedAt: "desc",
          },
          take: 10,
          select: {
            id: true,
            note: true,
            publishedAt: true,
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
        }),
      ]);

    // 3. Format rate history
    const rateHistory = publications.map((publication) => ({
      id: publication.id,
      note: publication.note,
      publishedAt: publication.publishedAt,
      rates: publication.rates.map((rate) => ({
        karat: rate.karat,
        purity: formatKarat(rate.karat),
        pricePerGram: Number(rate.pricePerGram),
        currency: rate.currency,
      })),
    }));

    // 4. Latest published rates
    const latestPublication = rateHistory[0] ?? null;

    const latestRates = latestPublication?.rates ?? [];

    // 5. Return dashboard response
    return NextResponse.json({
      success: true,
      data: {
        stats: {
          totalStores,
          activeStores,
          inactiveStores: totalStores - activeStores,
          totalUsers,
        },

        latestRates,

        rateHistory,

        lastUpdate: latestPublication?.publishedAt ?? null,

        generatedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    unstable_rethrow(error);
    console.error("Dashboard API Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch dashboard data",
      },
      { status: 500 }
    );
  }
}
