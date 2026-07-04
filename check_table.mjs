import dotenv from "dotenv";
dotenv.config();
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_STRING);

const tables = await sql`SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'promociones_detalles'`;
console.log("Table exists:", tables.length > 0);

if (tables.length === 0) {
  console.log("Creating table...");
  await sql`
    CREATE TABLE IF NOT EXISTS "promociones_detalles" (
      "id_promocion_detalle" SERIAL PRIMARY KEY,
      "id_promocion" INTEGER NOT NULL REFERENCES "promociones"("id_promocion") ON DELETE CASCADE,
      "id_producto" INTEGER REFERENCES "productos"("id_producto"),
      "id_combo" INTEGER REFERENCES "combos"("id_combo"),
      "cantidad" INTEGER DEFAULT 1 NOT NULL,
      "create_date" TIMESTAMP NOT NULL DEFAULT NOW(),
      "create_user_id" INTEGER NOT NULL REFERENCES "usuarios"("id_usuario"),
      "update_date" TIMESTAMP NOT NULL DEFAULT NOW(),
      "update_user_id" INTEGER NOT NULL REFERENCES "usuarios"("id_usuario"),
      "row_id" BIGSERIAL NOT NULL
    );
  `;
  console.log("Table created successfully!");
} else {
  console.log("Table already exists.");
}

const cols = await sql`SELECT column_name FROM information_schema.columns WHERE table_name = 'promociones_detalles' ORDER BY ordinal_position`;
console.log("Columns:", cols.map(c => c.column_name).join(", "));
