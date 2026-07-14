import { neon } from "@neondatabase/serverless";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env" });
const sql = neon(process.env.DATABASE_STRING);

const result = await sql`
  SELECT conname, pg_get_constraintdef(oid) as def
  FROM pg_constraint
  WHERE conrelid IN (
    'detalle_ordenes'::regclass,
    'promociones_detalles'::regclass,
    'ordenes'::regclass
  )
  AND contype = 'f'
  ORDER BY conrelid::regclass::text, conname
`;
console.table(result);
