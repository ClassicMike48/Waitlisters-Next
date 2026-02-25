import { drizzle } from 'drizzle-orm/postgres-js';
import { dbConfig } from '../../env';
import postgres from 'postgres';
import * as schema from "./schema"

const conn = postgres(dbConfig.url);
console.log(dbConfig);
export const db = drizzle(conn,{schema});