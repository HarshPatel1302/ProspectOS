import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

export async function middleware(request: NextRequest) {
  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
    return NextResponse.next();
  }

  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  });

  if (!token) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/import/:path*",
    "/leads/:path*",
    "/follow-ups/:path*",
    "/settings/:path*",
    "/campaigns/:path*",
    "/api/leads/:path*",
    "/api/dashboard/:path*",
    "/api/followups/:path*",
    "/api/campaigns/:path*",
    "/api/settings/:path*",
    "/api/search/:path*",
    "/api/lists/:path*",
  ],
};
