import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { getPermissionSession } from "@/lib/auth-guard";
import { PERMISSIONS } from "@/lib/permissions";

interface RouteContext {
  params: Promise<{ id: string }>;
}

function permissionDenied(message: string) {
  return NextResponse.json({ success: false, message }, { status: 403 });
}

function handleError(error: unknown) {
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

    const field = fields.includes("email")
      ? "Email"
      : fields.includes("phone")
      ? "Phone number"
      : fields.includes("websiteUrl")
      ? "Website"
      : "A unique field";

    return NextResponse.json(
      {
        success: false,
        message: `${field} is already registered`,
      },
      { status: 409 }
    );
  }

  console.error("Store API error:", error);

  return NextResponse.json(
    { success: false, message: "Internal server error" },
    { status: 500 }
  );
}

function normalizeWebsite(value: unknown) {
  if (value === null || value === "") return null;

  if (typeof value !== "string") return undefined;

  const raw = value.trim();
  if (!raw) return null;

  const normalized = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;

  try {
    const url = new URL(normalized);

    if (!url.hostname.includes(".")) return undefined;

    return url.toString();
  } catch {
    return undefined;
  }
}

// GET: دریافت جزئیات یک طلافروشی
export async function GET(request: NextRequest, { params }: RouteContext) {
  try {
    const session = await getPermissionSession(
      request,
      PERMISSIONS.STORES_VIEW
    );

    if (!session) {
      return permissionDenied("Store view permission required");
    }

    const { id } = await params;

    const store = await prisma.store.findUnique({
      where: { id },
      include: {
        pricingConfigs: true,
      },
    });

    if (!store) {
      return NextResponse.json(
        { success: false, message: "Store not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: store,
    });
  } catch (error) {
    return handleError(error);
  }
}

// PATCH: ویرایش اطلاعات طلافروشی
export async function PATCH(request: NextRequest, { params }: RouteContext) {
  try {
    const session = await getPermissionSession(
      request,
      PERMISSIONS.STORES_UPDATE
    );

    if (!session) {
      return permissionDenied("Store update permission required");
    }

    const { id } = await params;
    const body: unknown = await request.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { success: false, message: "Invalid request body" },
        { status: 400 }
      );
    }

    const dataBody = body as Record<string, unknown>;

    const existingStore = await prisma.store.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existingStore) {
      return NextResponse.json(
        { success: false, message: "Store not found" },
        { status: 404 }
      );
    }

    const data: {
      name?: string;
      ownerName?: string;
      email?: string;
      phone?: string;
      websiteUrl?: string | null;
      isActive?: boolean;
    } = {};

    if (dataBody.name !== undefined) {
      if (typeof dataBody.name !== "string" || !dataBody.name.trim()) {
        return NextResponse.json(
          { success: false, message: "Invalid store name" },
          { status: 400 }
        );
      }

      data.name = dataBody.name.trim();
    }

    if (dataBody.ownerName !== undefined) {
      if (
        typeof dataBody.ownerName !== "string" ||
        !dataBody.ownerName.trim()
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid owner name" },
          { status: 400 }
        );
      }

      data.ownerName = dataBody.ownerName.trim();
    }

    if (dataBody.email !== undefined) {
      if (
        typeof dataBody.email !== "string" ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(dataBody.email.trim())
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid email address" },
          { status: 400 }
        );
      }

      data.email = dataBody.email.trim().toLowerCase();
    }

    if (dataBody.phone !== undefined) {
      if (
        typeof dataBody.phone !== "string" ||
        dataBody.phone.trim().length < 5 ||
        dataBody.phone.trim().length > 30
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid phone number" },
          { status: 400 }
        );
      }

      data.phone = dataBody.phone.trim();
    }

    if (dataBody.websiteUrl !== undefined) {
      const websiteUrl = normalizeWebsite(dataBody.websiteUrl);

      if (websiteUrl === undefined) {
        return NextResponse.json(
          { success: false, message: "Invalid website URL" },
          { status: 400 }
        );
      }

      data.websiteUrl = websiteUrl;
    }

    if (dataBody.isActive !== undefined) {
      if (typeof dataBody.isActive !== "boolean") {
        return NextResponse.json(
          { success: false, message: "Invalid store status" },
          { status: 400 }
        );
      }

      data.isActive = dataBody.isActive;
    }

    if (Object.keys(data).length === 0) {
      return NextResponse.json(
        { success: false, message: "No valid fields provided" },
        { status: 400 }
      );
    }

    const updatedStore = await prisma.store.update({
      where: { id },
      data,
      include: {
        pricingConfigs: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Store updated successfully",
      data: updatedStore,
    });
  } catch (error) {
    return handleError(error);
  }
}

// DELETE: حذف طلافروشی
export async function DELETE(request: NextRequest, { params }: RouteContext) {
  try {
    const session = await getPermissionSession(
      request,
      PERMISSIONS.STORES_DELETE
    );

    if (!session) {
      return permissionDenied("Store delete permission required");
    }

    const { id } = await params;

    const existingStore = await prisma.store.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existingStore) {
      return NextResponse.json(
        { success: false, message: "Store not found" },
        { status: 404 }
      );
    }

    await prisma.store.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      message: "Store deleted successfully",
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2003"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "This store has related records and cannot be deleted",
        },
        { status: 409 }
      );
    }

    return handleError(error);
  }
}
