import pg from "pg";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env" });
const client = new pg.Client({ connectionString: process.env.DATABASE_STRING });
await client.connect();

await client.query(`ALTER TABLE "combo_detalles" DROP CONSTRAINT IF EXISTS "combo_detalles_id_producto_productos_id_producto_fk"`);
await client.query(`ALTER TABLE "combo_detalles" ADD CONSTRAINT "combo_detalles_id_producto_productos_id_producto_fk" FOREIGN KEY ("id_producto") REFERENCES "public"."productos"("id_producto") ON DELETE cascade`);

console.log("OK");

const { rows: result } = await client.query(`
  SELECT conname, pg_get_constraintdef(oid) as def
  FROM pg_constraint
  WHERE conrelid = 'combo_detalles'::regclass AND contype = 'f'
`);
console.table(result);

await client.end();
