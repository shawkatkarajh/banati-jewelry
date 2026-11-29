import { config } from "dotenv";
import { defineConfig } from "prisma/config";

// Same env files as Next.js (.env.local wins over .env)
config({ path: [".env.local", ".env"], quiet: true });

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // Netlify Database provides NETLIFY_DATABASE_URL; DATABASE_URL overrides it if set
    url: process.env.DATABASE_URL || process.env.NETLIFY_DATABASE_URL || "",
  },
});
