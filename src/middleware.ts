import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function middleware(request: any) {
  const session = await auth();

  // Protect dashboard routes
  if (request.nextUrl.pathname.startsWith("/dashboard")) {
    if (!session) {
      return NextResponse.redirect(new URL("/login", request.url));
    }

    // Role-based access control
    if (request.nextUrl.pathname.startsWith("/dashboard/admin") && session.user?.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/dashboard/student", request.url));
    }

    if (request.nextUrl.pathname.startsWith("/dashboard/student") && session.user?.role === "ADMIN") {
      return NextResponse.redirect(new URL("/dashboard/admin", request.url));
    }
  }

  // Redirect authenticated users away from login/signup
  if ((request.nextUrl.pathname === "/login" || request.nextUrl.pathname === "/signup") && session) {
    const redirectUrl = session.user?.role === "ADMIN" ? "/dashboard/admin" : "/dashboard/student";
    return NextResponse.redirect(new URL(redirectUrl, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/login", "/signup"],
};
