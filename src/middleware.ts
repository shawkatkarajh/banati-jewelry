import NextAuth from "next-auth";
import { authConfig } from "./auth.config";

// Only the admin area is protected; the public site (/ar, /en, /img, /api/track) is untouched.
export default NextAuth(authConfig).auth;

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
