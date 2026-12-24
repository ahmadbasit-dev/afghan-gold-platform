import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth-guard";

const VALID_KARATS = ["KARAT_18", "KARAT_21", "KARAT_22", "KARAT_24"] as const;

type ValidKarat = (typeof VALID_KARATS)[number];

interface RateInput {
  karat: ValidKarat;
  pricePerGram: number;
}

interface PublishBody {
  note?: string | null;
  rates: RateInput[];
}

function errorResponse(message: string, status: number) {
  return NextResponse.json(
    {
      success: false,
      message,
    },
    {
      status,
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}

function isValidRate(rate: unknown): rate is RateInput {
  if (!rate || typeof rate !== "object" || Array.isArray(rate)) {
    return false;
  }

  const item = rate as Record<string, unknown>;

  return (
    typeof item.karat === "string" &&
    VALID_KARATS.includes(item.karat as ValidKarat) &&
    typeof item.pricePerGram === "number" &&
    Number.isFinite(item.pricePerGram) &&
    item.pricePerGram > 0
  );
}

function isValidPublishBody(body: unknown): body is PublishBody {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return false;
  }

  const data = body as Record<string, unknown>;

  if (!Array.isArray(data.rates) || data.rates.length !== VALID_KARATS.length) {
    return false;
  }

  if (
    data.note !== undefined &&
    data.note !== null &&
    typeof data.note !== "string"
  ) {
    return false;
  }

  if (typeof data.note === "string" && data.note.length > 1000) {
    return false;
  }

  const seenKarats = new Set<string>();

  for (const rate of data.rates) {
    if (!isValidRate(rate)) {
      return false;
    }

    if (seenKarats.has(rate.karat)) {
      return false;
    }

    seenKarats.add(rate.karat);
  }

  return seenKarats.size === VALID_KARATS.length;
}

export async function POST(request: NextRequest) {
  try {
    // 1. Authenticate admin or chairman
    const session = await getAdminSession(request);

    if (!session) {
      return errorResponse("Unauthorized: Admin access required", 401);
    }

    // 2. Validate content type
    const contentType = request.headers.get("content-type") ?? "";

    if (!contentType.toLowerCase().includes("application/json")) {
      return errorResponse("Content-Type must be application/json", 415);
    }

    // 3. Parse request body
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return errorResponse("Invalid JSON body", 400);
    }

    // 4. Validate complete publication
    if (!isValidPublishBody(body)) {
      return errorResponse(
        "Invalid publication. All four gold karats with valid prices are required.",
        400
      );
    }

    const note =
      typeof body.note === "string" ? body.note.trim() || null : null;

    // 5. Save publication and rates in database
    const publication = await prisma.ratePublication.create({
      data: {
        note,
        status: "PUBLISHED",
        publishedAt: new Date(),

        rates: {
          create: body.rates.map((rate) => ({
            karat: rate.karat,
            pricePerGram: rate.pricePerGram,
            currency: "AFN",
          })),
        },
      },

      include: {
        rates: true,
      },
    });

    // 6. Notify Realtime Server after successful database save
    let realtimeDelivered = false;

    const realtimeSecret = process.env.INTERNAL_REALTIME_SECRET;
    const realtimeServerUrl =
      process.env.REALTIME_SERVER_URL ?? "http://127.0.0.1:4001";

    if (!realtimeSecret) {
      console.error("INTERNAL_REALTIME_SECRET is missing");
    } else {
      try {
        const publishUrl = new URL("/internal/publish", realtimeServerUrl);

        const realtimeResponse = await fetch(publishUrl, {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            "x-internal-secret": realtimeSecret,
          },

          body: JSON.stringify({
            publication,
          }),

          signal: AbortSignal.timeout(5000),
          cache: "no-store",
        });

        if (realtimeResponse.ok) {
          const realtimeResult = await realtimeResponse.json();

          if (realtimeResult.success === true) {
            realtimeDelivered = true;

            console.log(
              `Realtime notification sent for publication: ${publication.id}`
            );
          } else {
            console.error("Realtime server rejected publication notification");
          }
        } else {
          const errorText = await realtimeResponse.text();

          console.error(
            "Realtime notification failed:",
            realtimeResponse.status,
            errorText
          );
        }
      } catch (error) {
        console.error(
          "Realtime server unavailable:",
          error instanceof Error ? error.message : error
        );
      }
    }

    // 7. Return successful database publication result
    return NextResponse.json(
      {
        success: true,

        message: realtimeDelivered
          ? "Gold rates published successfully"
          : "Gold rates saved, but live notification failed",

        realtimeDelivered,
        data: publication,
      },
      {
        status: 201,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    console.error("Publish Rates Error:", error);

    return errorResponse("Failed to publish gold rates", 500);
  }
}
