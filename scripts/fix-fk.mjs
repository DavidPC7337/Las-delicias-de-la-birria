import { neon } from "@neondatabase/serverless";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env" });
const sql = neon(process.env.DATABASE_STRING);

// Ejecutar cada ALTER TABLE de a una, secuencialmente, usando template tag
const queries = [
  // --- detalle_ordenes ---
  sql`ALTER TABLE "detalle_ordenes" DROP CONSTRAINT IF EXISTS "detalle_ordenes_id_producto_productos_id_producto_fk"`,
  sql`ALTER TABLE "detalle_ordenes" ADD CONSTRAINT "detalle_ordenes_id_producto_productos_id_producto_fk" FOREIGN KEY ("id_producto") REFERENCES "public"."productos"("id_producto") ON DELETE set null ON UPDATE no action`,

  sql`ALTER TABLE "detalle_ordenes" DROP CONSTRAINT IF EXISTS "detalle_ordenes_id_combo_combos_id_combo_fk"`,
  sql`ALTER TABLE "detalle_ordenes" ADD CONSTRAINT "detalle_ordenes_id_combo_combos_id_combo_fk" FOREIGN KEY ("id_combo") REFERENCES "public"."combos"("id_combo") ON DELETE set null ON UPDATE no action`,

  sql`ALTER TABLE "detalle_ordenes" DROP CONSTRAINT IF EXISTS "detalle_ordenes_id_topping_toppings_id_topping_fk"`,
  sql`ALTER TABLE "detalle_ordenes" ADD CONSTRAINT "detalle_ordenes_id_topping_toppings_id_topping_fk" FOREIGN KEY ("id_topping") REFERENCES "public"."toppings"("id_topping") ON DELETE set null ON UPDATE no action`,

  // --- promociones_detalles (tiene nombres _fkey) ---
  sql`ALTER TABLE "promociones_detalles" DROP CONSTRAINT IF EXISTS "promociones_detalles_id_producto_fkey"`,
  sql`ALTER TABLE "promociones_detalles" ADD CONSTRAINT "promociones_detalles_id_producto_fkey" FOREIGN KEY ("id_producto") REFERENCES "public"."productos"("id_producto") ON DELETE set null`,

  sql`ALTER TABLE "promociones_detalles" DROP CONSTRAINT IF EXISTS "promociones_detalles_id_combo_fkey"`,
  sql`ALTER TABLE "promociones_detalles" ADD CONSTRAINT "promociones_detalles_id_combo_fkey" FOREIGN KEY ("id_combo") REFERENCES "public"."combos"("id_combo") ON DELETE set null`,

  // --- ordenes ---
  sql`ALTER TABLE "ordenes" DROP CONSTRAINT IF EXISTS "ordenes_id_promocion_promociones_id_promocion_fk"`,
  sql`ALTER TABLE "ordenes" ADD CONSTRAINT "ordenes_id_promocion_promociones_id_promocion_fk" FOREIGN KEY ("id_promocion") REFERENCES "public"."promociones"("id_promocion") ON DELETE set null ON UPDATE no action`,
];

for (let i = 0; i < queries.length; i++) {
  const q = queries[i];
  try {
    console.log(`[${i + 1}/${queries.length}] Ejecutando...`);
    await q;
    console.log("  OK");
  } catch (e) {
    console.error(`  ERROR:`, e.message || e);
  }
}

// Verificar
console.log("\n=== Constraint resultantes ===");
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

for (const row of result) {
  console.log(`  ${row.conname}: ${row.def}`);
}
