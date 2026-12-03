import { dbConfig } from "./env";
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  out: "./drizzle/migrations",
  schema: ["./src/lib/db/schema/*", "./src/lib/auth/auth-schema.ts"],
  dialect: "postgresql",
  dbCredentials: {
    url: dbConfig.url,
  },
  casing: "snake_case",
  verbose: true, // for debugging
});
