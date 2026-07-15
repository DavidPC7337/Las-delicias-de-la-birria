import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import * as schema from "./schemas/index";
import * as relations from "./relations";

const pool = new Pool({
  connectionString: import.meta.env.DATABASE_STRING,
});

export const db = drizzle(pool, {
  schema: {
    ...schema,
    ...relations,
  },
});
