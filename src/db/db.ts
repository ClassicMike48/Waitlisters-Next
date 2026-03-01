// Import drizzle ORM for Postgres integration
import { drizzle } from "drizzle-orm/postgres-js";

// Import database configuration (URL, credentials)
import { dbConfig } from "../../env";

// Import Postgres client for connection
import postgres from "postgres";

// Import all table schemas (aggregated from schema files)
import * as schema from "./schema/schema";

// Create a Postgres connection using the config URL
const conn = postgres(dbConfig.url);

// Initialize drizzle ORM with the connection and schema
export const db = drizzle(conn, { schema });
