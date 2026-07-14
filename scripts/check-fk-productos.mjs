import { neon } from "@neondatabase/serverless";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env" });
const sql = neon(process.env.DATABASE_STRING);

const result = await sql`
  SELECT conrelid::regclass::text AS table_name,
         conname,
         pg_get_constraintdef(oid) AS def
  FROM pg_constraint
  WHERE contype = 'f'
    AND pg_get_constraintdef(oid) LIKE '%productos%'
  ORDER BY conrelid::regclass::text
`;
console.table(result);
