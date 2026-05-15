import { dbConfig } from "./env";
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  out: "./drizzle",
  schema: "./src/db/schema/*",
  dialect: "postgresql",
  dbCredentials: {
    url: dbConfig.url,
  },
  casing: "snake_case",
  verbose: true, // for debugging
});
