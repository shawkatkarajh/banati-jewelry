/**
 * Creates the admin user from ADMIN_EMAIL / ADMIN_PASSWORD. Add-only: if that email already has
 * an account, nothing changes (not even the password).
 *
 * netlify.toml runs this in every build. Without ADMIN_PASSWORD it does nothing, so remove
 * ADMIN_PASSWORD from Netlify once the account exists.
 */
import { config } from "dotenv";
config({ path: [".env.local", ".env"], quiet: true }); // variables that are already set win

import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { PrismaClient } from "../src/generated/prisma/client";

const MIN_LENGTH = 10;

async function main() {
  const password = process.env.ADMIN_PASSWORD;
  if (!process.env.ADMIN_EMAIL || !password) {
    console.log("Admin user: ADMIN_EMAIL / ADMIN_PASSWORD not set, skipped");
    return;
  }
  // Same normalisation as the login form (src/auth.ts)
  const email = z.string().trim().toLowerCase().email().max(200).safeParse(process.env.ADMIN_EMAIL);
  if (!email.success) throw new Error("ADMIN_EMAIL is not a valid email address");
  // bcrypt ignores everything after 72 bytes
  if (password.length < MIN_LENGTH || Buffer.byteLength(password) > 72) {
    throw new Error(`ADMIN_PASSWORD must be ${MIN_LENGTH} to 72 characters`);
  }

  const url = process.env.DATABASE_URL || process.env.NETLIFY_DB_URL;
  if (!url) throw new Error("Set DATABASE_URL (or NETLIFY_DB_URL) first");
  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
  try {
    const { count } = await db.adminUser.createMany({
      data: [{ email: email.data, passwordHash: await bcrypt.hash(password, 12), name: process.env.ADMIN_NAME || "Youssef El Halabi" }],
      skipDuplicates: true,
    });
    console.log(count ? "Admin user: created" : "Admin user: already exists, left unchanged");
  } finally {
    await db.$disconnect();
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exitCode = 1;
});
