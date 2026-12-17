import { NextRequest, NextResponse } from "next/server";

const protectedPaths = ["/dashboard", "/complaints"];
const staffOnlyPaths = ["/analytics", "/agent"];
const authPaths = ["/login", "/signup"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const userId = request.cookies.get("user_id")?.value;
  const userRole = request.cookies.get("user_role")?.value;

  const isProtected = protectedPaths.some((p) => pathname.startsWith(p));
  const isStaffOnly = staffOnlyPaths.some((p) => pathname.startsWith(p));
  const isAuthPage = authPaths.includes(pathname);

  if ((isProtected || isStaffOnly) && !userId) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (isStaffOnly && userRole !== "staff") {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  if (isAuthPage && userId) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/complaints/:path*", "/analytics/:path*", "/agent/:path*", "/login", "/signup"],
};
