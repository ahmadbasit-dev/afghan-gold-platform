import { auth } from "@/lib/auth";
import { hasPermission, type PermissionKey } from "@/lib/permissions";

export async function getAdminSession(request: Request) {
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  if (!session) {
    return null;
  }

  const { user } = session;

  if (!user.isActive || user.banned) {
    return null;
  }

  const allowedRoles = ["admin", "chairman"];

  if (typeof user.role !== "string" || !allowedRoles.includes(user.role)) {
    return null;
  }

  return session;
}

/**
 * Verify that the authenticated user has a specific permission.
 */
export async function getPermissionSession(
  request: Request,
  permission: PermissionKey
) {
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  if (!session) {
    return null;
  }

  const { user } = session;

  if (!user.isActive || user.banned) {
    return null;
  }

  const allowed = await hasPermission(user.id, permission);

  if (!allowed) {
    return null;
  }

  return session;
}
