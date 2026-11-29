import type { NextAuthConfig } from "next-auth";

/**
 * Edge-safe part of the Auth.js config (used by middleware): no database, no bcrypt.
 * Protects /admin and /api/admin; everything else on the site is public.
 */
export const authConfig = {
  pages: { signIn: "/admin/login" },
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
  trustHost: true,
  providers: [],
  callbacks: {
    authorized({ auth, request }) {
      const { pathname } = request.nextUrl;
      const loggedIn = Boolean(auth?.user);
      if (pathname.startsWith("/admin/login")) {
        return loggedIn ? Response.redirect(new URL("/admin", request.nextUrl)) : true;
      }
      if (pathname.startsWith("/api/admin")) {
        return loggedIn || Response.json({ error: "unauthorized" }, { status: 401 });
      }
      // false → redirect to /admin/login
      return loggedIn;
    },
    jwt({ token, user }) {
      if (user) token.uid = user.id;
      return token;
    },
    session({ session, token }) {
      if (session.user && token.uid) session.user.id = String(token.uid);
      return session;
    },
  },
} satisfies NextAuthConfig;
