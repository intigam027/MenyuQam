import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";
import { locales, defaultLocale } from "./i18n/routing";

const AUTH_PREFIXES = ["/auth"];
const OWNER_PREFIXES = ["/restaurant-owner"];
const ADMIN_PREFIXES = ["/admin"];
const PUBLIC_PREFIXES = ["/search", "/restaurant"];

function hasLocalePrefix(pathname: string): boolean {
  return locales.some(
    (locale) =>
      pathname === `/${locale}` || pathname.startsWith(`/${locale}/`)
  );
}

function stripLocale(pathname: string): string {
  for (const locale of locales) {
    if (pathname === `/${locale}`) return "/";
    if (pathname.startsWith(`/${locale}/`))
      return pathname.replace(`/${locale}`, "");
  }
  return pathname;
}

function startsWithAny(pathname: string, prefixes: string[]): boolean {
  return prefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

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

    const basePath = stripLocale(pathname);
    const token = req.nextauth.token;

    // /dashboard redirect based on role — MUST come before i18n redirect
    if (basePath === "/dashboard") {
      if (!token) {
        return NextResponse.redirect(new URL("/auth/signin", req.url));
      }
      const role = token.role as string;
      if (role === "SUPER_ADMIN") {
        return NextResponse.redirect(new URL("/admin/dashboard", req.url));
      }
      if (role === "RESTAURANT_OWNER") {
        return NextResponse.redirect(new URL("/restaurant-owner/dashboard", req.url));
      }
      return NextResponse.redirect(new URL("/", req.url));
    }

    // If locale-prefixed path matches an exempt route, redirect to non-locale version
    if (hasLocalePrefix(pathname) && pathname !== basePath) {
      const isExemptRoute =
        startsWithAny(basePath, AUTH_PREFIXES) ||
        startsWithAny(basePath, OWNER_PREFIXES) ||
        startsWithAny(basePath, ADMIN_PREFIXES) ||
        startsWithAny(basePath, PUBLIC_PREFIXES);

      if (isExemptRoute) {
        return NextResponse.redirect(new URL(basePath, req.url));
      }
    }

    // i18n redirect — exempt public + protected routes from locale prefix
    const isExempt =
      startsWithAny(pathname, AUTH_PREFIXES) ||
      startsWithAny(pathname, OWNER_PREFIXES) ||
      startsWithAny(pathname, ADMIN_PREFIXES) ||
      startsWithAny(pathname, PUBLIC_PREFIXES);

    if (!isExempt && !hasLocalePrefix(pathname)) {
      return NextResponse.redirect(
        new URL(`/${defaultLocale}${pathname}`, req.url)
      );
    }

    // /auth/* routes - only for unauthenticated users
    if (startsWithAny(basePath, AUTH_PREFIXES)) {
      if (token) {
        return NextResponse.redirect(new URL("/", req.url));
      }
      return NextResponse.next();
    }

    // /restaurant-owner/* - owner or super admin
    if (startsWithAny(basePath, OWNER_PREFIXES)) {
      if (
        !token ||
        (token.role !== "RESTAURANT_OWNER" && token.role !== "SUPER_ADMIN")
      ) {
        return NextResponse.redirect(new URL("/auth/signin", req.url));
      }
      return NextResponse.next();
    }

    // /admin/* - super admin only
    if (startsWithAny(basePath, ADMIN_PREFIXES)) {
      if (!token || token.role !== "SUPER_ADMIN") {
        return NextResponse.redirect(new URL("/auth/signin", req.url));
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
