import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { getPermissionSession } from "@/lib/auth-guard";
import { PERMISSIONS } from "@/lib/permissions";

function permissionDenied(message: string) {
  return NextResponse.json({ success: false, message }, { status: 403 });
}

function validateStore(data: {
  name?: unknown;
  ownerName?: unknown;
  email?: unknown;
  phone?: unknown;
  websiteUrl?: unknown;
}) {
  const name = typeof data.name === "string" ? data.name.trim() : "";
  const ownerName =
    typeof data.ownerName === "string" ? data.ownerName.trim() : "";
  const email =
    typeof data.email === "string" ? data.email.trim().toLowerCase() : "";
  const phone = typeof data.phone === "string" ? data.phone.trim() : "";

  let websiteUrl: string | null = null;

  if (typeof data.websiteUrl === "string" && data.websiteUrl.trim()) {
    const rawWebsite = data.websiteUrl.trim();
    const normalized = /^https?:\/\//i.test(rawWebsite)
      ? rawWebsite
      : `https://${rawWebsite}`;

    try {
      const url = new URL(normalized);

      if (!url.hostname.includes(".")) {
        return { error: "Invalid website URL" };
      }

      websiteUrl = url.toString();
    } catch {
      return { error: "Invalid website URL" };
    }
  }

  if (!name || !ownerName || !email || !phone) {
    return { error: "Name, owner name, email and phone are required" };
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "Invalid email address" };
  }

  if (phone.length < 5 || phone.length > 30) {
    return { error: "Invalid phone number" };
  }

  return {
    data: {
      name,
      ownerName,
      email,
      phone,
      websiteUrl,
    },
  };
}

function handlePrismaError(error: unknown) {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2002"
  ) {
    const target =
      "meta" in error &&
      typeof error.meta === "object" &&
      error.meta !== null &&
      "target" in error.meta
        ? error.meta.target
        : null;

    const fields = Array.isArray(target) ? target : [target];

    if (fields.includes("email")) {
      return NextResponse.json(
        { success: false, message: "This email is already registered" },
        { status: 409 }
      );
    }

    if (fields.includes("phone")) {
      return NextResponse.json(
        { success: false, message: "This phone number is already registered" },
        { status: 409 }
      );
    }

    if (fields.includes("websiteUrl")) {
      return NextResponse.json(
        { success: false, message: "This website is already registered" },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { success: false, message: "A unique field already exists" },
      { status: 409 }
    );
  }

  console.error("Store API error:", error);

  return NextResponse.json(
    { success: false, message: "Internal server error" },
    { status: 500 }
  );
}

// GET: دریافت تمام طلافروشی‌ها
export async function GET(request: NextRequest) {
  try {
    const session = await getPermissionSession(
      request,
      PERMISSIONS.STORES_VIEW
    );

    if (!session) {
      return permissionDenied("Store view permission required");
    }

    const stores = await prisma.store.findMany({
      include: {
        pricingConfigs: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({
      success: true,
      count: stores.length,
      data: stores,
    });
  } catch (error) {
    return handlePrismaError(error);
  }
}

// POST: ثبت طلافروشی جدید
export async function POST(request: NextRequest) {
  try {
    const session = await getPermissionSession(
      request,
      PERMISSIONS.STORES_CREATE
    );

    if (!session) {
      return permissionDenied("Store create permission required");
    }

    const body: unknown = await request.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { success: false, message: "Invalid request body" },
        { status: 400 }
      );
    }

    const validation = validateStore(body);

    if ("error" in validation) {
      return NextResponse.json(
        { success: false, message: validation.error },
        { status: 400 }
      );
    }

    const store = await prisma.store.create({
      data: validation.data!,
      include: {
        pricingConfigs: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Store registered successfully",
        data: store,
      },
      { status: 201 }
    );
  } catch (error) {
    return handlePrismaError(error);
  }
}
