import { drizzle } from "drizzle-orm/postgres-js";
import { dbConfig } from "../../env";
import postgres from "postgres";
import { schema } from "./schema";
import type { schemaTypes } from "./schema";

const conn = postgres(dbConfig.url);
export const db = drizzle(conn, { schema, casing: "snake_case" }); //casing will automatically convert typescript keys from camelCase to snake_case for db columns.
