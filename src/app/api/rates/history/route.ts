
import { unstable_rethrow } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const searchParams = new URL(request.url).searchParams;

    const limitParam = searchParams.get("limit");

    // Validate and limit the number of results
    const limit = limitParam ? Number(limitParam) : 10;

    if (
      !Number.isInteger(limit) ||
      limit < 1 ||
      limit > 50
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Limit must be between 1 and 50",
        },
        { status: 400 }
      );
    }

    // Get published rate history
    const publications = await prisma.ratePublication.findMany({
      where: {
        status: "PUBLISHED",
        publishedAt: {
          not: null,
        },
      },

      orderBy: {
        publishedAt: "desc",
      },

      take: limit,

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
    });

    return NextResponse.json({
      success: true,
      count: publications.length,
      data: publications,
    });
  } catch (error) {
    unstable_rethrow(error);
    console.error("Rate History Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch rate history",
      },
      { status: 500 }
    );
  }
}
