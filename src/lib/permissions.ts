
import { prisma } from "@/lib/prisma";

/**
 * Central permission keys
 */
export const PERMISSIONS = {
  DASHBOARD_VIEW: "dashboard.view",

  USERS_VIEW: "users.view",
  USERS_CREATE: "users.create",
  USERS_UPDATE: "users.update",
  USERS_DELETE: "users.delete",

  STORES_VIEW: "stores.view",
  STORES_CREATE: "stores.create",
  STORES_UPDATE: "stores.update",
  STORES_DELETE: "stores.delete",
  STORES_MANAGE_STATUS: "stores.manage_status",

  RATES_VIEW: "rates.view",
  RATES_PUBLISH: "rates.publish",
  RATES_MANAGE: "rates.manage",

  PRICING_VIEW: "pricing.view",
  PRICING_UPDATE: "pricing.update",

  ANNOUNCEMENTS_VIEW: "announcements.view",
  ANNOUNCEMENTS_CREATE: "announcements.create",
  ANNOUNCEMENTS_UPDATE: "announcements.update",
  ANNOUNCEMENTS_DELETE: "announcements.delete",

  REPORTS_VIEW: "reports.view",
  SETTINGS_MANAGE: "settings.manage",
} as const;

export type PermissionKey =
  (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

/**
 * Check whether a user has a specific permission.
 */
export async function hasPermission(
  userId: string,
  permission: PermissionKey,
): Promise<boolean> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      isActive: true,
      banned: true,
      roles: {
        select: {
          role: {
            select: {
              permissions: {
                select: {
                  permission: {
                    select: {
                      key: true,
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  });

  if (!user || !user.isActive || user.banned) {
    return false;
  }

  return user.roles.some((userRole) =>
    userRole.role.permissions.some(
      (rolePermission) =>
        rolePermission.permission.key === permission,
    ),
  );
}

/**
 * Check whether a user has at least one permission.
 */
export async function hasAnyPermission(
  userId: string,
  permissions: PermissionKey[],
): Promise<boolean> {
  const results = await Promise.all(
    permissions.map((permission) =>
      hasPermission(userId, permission),
    ),
  );

  return results.some(Boolean);
}
