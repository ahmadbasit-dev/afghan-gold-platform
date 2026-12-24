import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const KARAT_ORDER = ["KARAT_24", "KARAT_22", "KARAT_21", "KARAT_18"];

const PURITY_LABELS: Record<string, string> = {
  KARAT_24: "24K",
  KARAT_22: "22K",
  KARAT_21: "21K",
  KARAT_18: "18K",
};

export async function GET() {
  try {
    const publication = await prisma.ratePublication.findFirst({
      where: {
        status: "PUBLISHED",
        publishedAt: {
          not: null,
        },
      },
      orderBy: {
        publishedAt: "desc",
      },
      include: {
        rates: true,
      },
    });

    if (!publication) {
      return NextResponse.json(
        {
          success: false,
          message: "No published rates found",
        },
        {
          status: 404,
          headers: {
            "Cache-Control": "no-store",
          },
        }
      );
    }

    const rates = [...publication.rates]
      .sort(
        (a, b) => KARAT_ORDER.indexOf(a.karat) - KARAT_ORDER.indexOf(b.karat)
      )
      .map((rate) => ({
        id: rate.id,
        karat: rate.karat,
        purity: PURITY_LABELS[rate.karat] ?? rate.karat,
        pricePerGram: Number(rate.pricePerGram),
        currency: rate.currency,
      }));

    return NextResponse.json(
      {
        success: true,
        data: {
          id: publication.id,
          status: publication.status,
          publishedAt: publication.publishedAt,
          note: publication.note,
          rates,
        },
      },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (error) {
    console.error("Get Latest Rates Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch latest rates",
      },
      {
        status: 500,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  }
}
