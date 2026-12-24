import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { getPermissionSession } from "@/lib/auth-guard";
import { PERMISSIONS } from "@/lib/permissions";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  try {
    const session = await getPermissionSession(
      request,
      PERMISSIONS.STORES_MANAGE_STATUS
    );

    if (!session) {
      return NextResponse.json(
        {
          success: false,
          message: "Store status management permission required",
        },
        { status: 403 }
      );
    }

    const { id } = await params;
    const body: unknown = await request.json();

    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body) ||
      typeof (body as Record<string, unknown>).isActive !== "boolean"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "isActive must be a boolean",
        },
        { status: 400 }
      );
    }

    const isActive = (body as { isActive: boolean }).isActive;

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

    const store = await prisma.store.update({
      where: { id },
      data: {
        isActive,
      },
      select: {
        id: true,
        name: true,
        ownerName: true,
        isActive: true,
        updatedAt: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: isActive
        ? "Store activated successfully"
        : "Store deactivated successfully",
      data: store,
    });
  } catch (error) {
    console.error("Store status API error:", error);

    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
