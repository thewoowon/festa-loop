import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  // @ts-ignore — authToken is a valid libsql field not yet typed in Prisma's defineConfig
  datasource: {
    url: process.env.TURSO_DATABASE_URL
      ? process.env.TURSO_DATABASE_URL.replace("libsql://", "libsql+https://")
      : "file:./prisma/dev.db",
    authToken: process.env.TURSO_AUTH_TOKEN,
  },
});
