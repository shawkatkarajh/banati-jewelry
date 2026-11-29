import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

/** Netlify Database provides NETLIFY_DATABASE_URL; DATABASE_URL overrides it (e.g. for local dev). */
export const databaseUrl = process.env.DATABASE_URL || process.env.NETLIFY_DATABASE_URL || "";

function createClient() {
  return new PrismaClient({ adapter: new PrismaPg({ connectionString: databaseUrl }) });
}

// One client per server instance (and one across hot reloads in development)
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };
export const db = globalForPrisma.prisma ?? createClient();
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
