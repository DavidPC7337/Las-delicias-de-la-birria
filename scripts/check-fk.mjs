import pg from "pg";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env" });
const client = new pg.Client({ connectionString: process.env.DATABASE_STRING });
await client.connect();

const { rows: result } = await client.query(`
  SELECT conname, pg_get_constraintdef(oid) as def
  FROM pg_constraint
  WHERE conrelid IN (
    'detalle_ordenes'::regclass,
    'promociones_detalles'::regclass,
    'ordenes'::regclass
  )
  AND contype = 'f'
  ORDER BY conrelid::regclass::text, conname
`);
console.table(result);

await client.end();
