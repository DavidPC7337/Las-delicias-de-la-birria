import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schemas/index";
import * as relations from "./relations";

const sql = neon(import.meta.env.DATABASE_STRING);

export const neonSql = sql;

export const db = drizzle(sql, {
  schema: {
    ...schema,
    ...relations,
  },
});
