import bcrypt from "bcryptjs";
import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { z } from "zod";
import { authConfig } from "./auth.config";
import { db } from "@/lib/db";
import { clientIp, sha256 } from "@/lib/request";

// Real hash of a random value, compared against when the email is unknown (constant timing)
const DUMMY_HASH = bcrypt.hashSync(crypto.randomUUID(), 10);
const MAX_FAILS = 5;
const WINDOW_MS = 15 * 60 * 1000;

class RateLimited extends CredentialsSignin {
  code = "rate_limited";
}

const credentialsSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(200),
  password: z.string().min(1).max(200),
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(raw, request) {
        const ipHash = sha256(`login:${clientIp(request.headers)}`);
        const since = new Date(Date.now() - WINDOW_MS);
        const fails = await db.loginAttempt.count({ where: { ipHash, createdAt: { gte: since } } });
        if (fails >= MAX_FAILS) throw new RateLimited();

        const parsed = credentialsSchema.safeParse(raw);
        const user = parsed.success ? await db.adminUser.findUnique({ where: { email: parsed.data.email } }) : null;
        // Always run bcrypt (even for unknown emails) so timing doesn't reveal which emails exist
        const ok = await bcrypt.compare(
          parsed.success ? parsed.data.password : "x",
          user?.passwordHash ?? DUMMY_HASH,
        );

        if (!user || !ok) {
          await db.loginAttempt.create({ data: { ipHash } });
          return null;
        }
        await db.loginAttempt.deleteMany({ where: { ipHash } });
        return { id: user.id, email: user.email, name: user.name };
      },
    }),
  ],
});
