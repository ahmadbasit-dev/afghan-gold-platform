import createMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import { routing } from "./i18n/routing";

const handleI18nRouting = createMiddleware(routing);

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Detect locale
  const segments = pathname.split("/").filter(Boolean);
  const firstSegment = segments[0];

  const hasLocale = routing.locales.includes(
    firstSegment as (typeof routing.locales)[number]
  );

  // Let next-intl handle URLs without locale
  if (!hasLocale) {
    return handleI18nRouting(request);
  }

  const locale = firstSegment;

  // Admin routes
  const adminPath = `/${locale}/admin`;
  const loginPath = `${adminPath}/login`;
  const dashboardPath = adminPath;

  const isAdminRoute =
    pathname === adminPath || pathname.startsWith(`${adminPath}/`);

  const isLoginPage = pathname === loginPath || pathname === `${loginPath}/`;

  // Public website: no authentication required
  if (!isAdminRoute) {
    return handleI18nRouting(request);
  }

  // Admin login page: authentication is not required
  if (isLoginPage) {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    const isAuthenticated =
      !!session &&
      session.user.isActive &&
      !session.user.banned &&
      typeof session.user.role === "string" &&
      ["admin", "chairman"].includes(session.user.role);

    if (isAuthenticated) {
      return NextResponse.redirect(new URL(dashboardPath, request.url));
    }

    return handleI18nRouting(request);
  }

  // Protect all other admin pages
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  const isAuthenticated =
    !!session &&
    session.user.isActive &&
    !session.user.banned &&
    typeof session.user.role === "string" &&
    ["admin", "chairman"].includes(session.user.role);

  if (!isAuthenticated) {
    return NextResponse.redirect(new URL(loginPath, request.url));
  }

  return handleI18nRouting(request);
}

export const config = {
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
