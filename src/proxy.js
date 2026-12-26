import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

export async function proxy(req) {
  const token = await getToken({
    req,
    secret: process.env.NEXTAUTH_SECRET,
  });

  const { pathname } = req.nextUrl;

  // Protect admin routes
  if (pathname.startsWith("/admin")) {
    // Not logged in
    if (!token?.accessToken) {
      return NextResponse.redirect(new URL("/", req.url));
    }

    // What each role can see and do is decided by the API (config/access.php there).
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
