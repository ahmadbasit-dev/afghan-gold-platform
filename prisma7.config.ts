import { config as loadEnv } from "dotenv";
import { defineConfig } from "prisma/config";

loadEnv({ path: ".env" });

const isNeon = process.env.PRISMA_TARGET === "neon";

const neonEnv = isNeon
  ? loadEnv({ path: ".env.neon" })
  : undefined;

const databaseUrl = isNeon
  ? neonEnv?.parsed?.DATABASE_URL_UNPOOLED
  : process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error(
    isNeon
      ? "Neon Direct DATABASE_URL_UNPOOLED is missing from .env.neon"
      : "DATABASE_URL is missing from .env"
  );
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: databaseUrl,
  },
});
