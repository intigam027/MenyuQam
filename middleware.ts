import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";
import { locales, defaultLocale } from "./i18n/routing";

export default withAuth(
  function middleware(req) {
    const { pathname } = req.nextUrl;

    // Skip static/api
    if (
      pathname.startsWith("/_next") ||
      pathname.startsWith("/api") ||
      pathname.includes(".")
    ) {
      return NextResponse.next();
    }

    // i18n redirect
    const pathnameIsMissingLocale = locales.every(
      (locale) =>
        !pathname.startsWith(`/${locale}/`) && pathname !== `/${locale}`
    );
    if (pathnameIsMissingLocale) {
      return NextResponse.redirect(
        new URL(`/${defaultLocale}${pathname}`, req.url)
      );
    }

    const token = req.nextauth.token;

    // /auth/* routes - only for unauthenticated users
    if (pathname.startsWith(`/${defaultLocale}/auth`) || pathname.startsWith(`/${locales.find(l => l !== defaultLocale)}/auth`)) {
      if (token) {
        return NextResponse.redirect(new URL(`/${defaultLocale}/`, req.url));
      }
      return NextResponse.next();
    }

    // /restaurant-owner/* - owner or super admin
    if (
      pathname.startsWith(`/${defaultLocale}/restaurant-owner`) ||
      pathname.startsWith(`/${locales.find(l => l !== defaultLocale)}/restaurant-owner`)
    ) {
      if (
        !token ||
        (token.role !== "RESTAURANT_OWNER" && token.role !== "SUPER_ADMIN")
      ) {
        return NextResponse.redirect(
          new URL(`/${defaultLocale}/auth/signin`, req.url)
        );
      }
      return NextResponse.next();
    }

    // /admin/* - super admin only
    if (
      pathname.startsWith(`/${defaultLocale}/admin`) ||
      pathname.startsWith(`/${locales.find(l => l !== defaultLocale)}/admin`)
    ) {
      if (!token || token.role !== "SUPER_ADMIN") {
        return NextResponse.redirect(
          new URL(`/${defaultLocale}/auth/signin`, req.url)
        );
      }
      return NextResponse.next();
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: () => true,
    },
  }
);

export const config = {
  matcher: ["/((?!_next|api|.*\\..*))"],
};
