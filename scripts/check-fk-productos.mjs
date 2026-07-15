import pg from "pg";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env" });
const client = new pg.Client({ connectionString: process.env.DATABASE_STRING });
await client.connect();

const { rows: result } = await client.query(`
  SELECT conrelid::regclass::text AS table_name,
         conname,
         pg_get_constraintdef(oid) AS def
  FROM pg_constraint
  WHERE contype = 'f'
    AND pg_get_constraintdef(oid) LIKE '%productos%'
  ORDER BY conrelid::regclass::text
`);
console.table(result);

await client.end();
