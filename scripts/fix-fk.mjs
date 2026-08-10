import mysql from "mysql2/promise";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env" });
const connection = await mysql.createConnection(process.env.DATABASE_STRING);

const queries = [
  { sql: `ALTER TABLE detalle_ordenes DROP FOREIGN KEY IF EXISTS detalle_ordenes_id_producto_productos_id_producto_fk` },
  { sql: `ALTER TABLE detalle_ordenes ADD CONSTRAINT detalle_ordenes_id_producto_productos_id_producto_fk FOREIGN KEY (id_producto) REFERENCES productos(id_producto) ON DELETE SET NULL ON UPDATE NO ACTION` },
  { sql: `ALTER TABLE detalle_ordenes DROP FOREIGN KEY IF EXISTS detalle_ordenes_id_combo_combos_id_combo_fk` },
  { sql: `ALTER TABLE detalle_ordenes ADD CONSTRAINT detalle_ordenes_id_combo_combos_id_combo_fk FOREIGN KEY (id_combo) REFERENCES combos(id_combo) ON DELETE SET NULL ON UPDATE NO ACTION` },
  { sql: `ALTER TABLE detalle_ordenes DROP FOREIGN KEY IF EXISTS detalle_ordenes_id_topping_toppings_id_topping_fk` },
  { sql: `ALTER TABLE detalle_ordenes ADD CONSTRAINT detalle_ordenes_id_topping_toppings_id_topping_fk FOREIGN KEY (id_topping) REFERENCES toppings(id_topping) ON DELETE SET NULL ON UPDATE NO ACTION` },
  { sql: `ALTER TABLE promociones_detalles DROP FOREIGN KEY IF EXISTS promociones_detalles_id_producto_fkey` },
  { sql: `ALTER TABLE promociones_detalles ADD CONSTRAINT promociones_detalles_id_producto_fkey FOREIGN KEY (id_producto) REFERENCES productos(id_producto) ON DELETE SET NULL` },
  { sql: `ALTER TABLE promociones_detalles DROP FOREIGN KEY IF EXISTS promociones_detalles_id_combo_fkey` },
  { sql: `ALTER TABLE promociones_detalles ADD CONSTRAINT promociones_detalles_id_combo_fkey FOREIGN KEY (id_combo) REFERENCES combos(id_combo) ON DELETE SET NULL` },
  { sql: `ALTER TABLE ordenes DROP FOREIGN KEY IF EXISTS ordenes_id_promocion_promociones_id_promocion_fk` },
  { sql: `ALTER TABLE ordenes ADD CONSTRAINT ordenes_id_promocion_promociones_id_promocion_fk FOREIGN KEY (id_promocion) REFERENCES promociones(id_promocion) ON DELETE SET NULL ON UPDATE NO ACTION` },
];

for (let i = 0; i < queries.length; i++) {
  try {
    console.log(`[${i + 1}/${queries.length}] Ejecutando...`);
    await connection.query(queries[i].sql);
    console.log("  OK");
  } catch (e) {
    console.error(`  ERROR:`, e.message || e);
  }
}

console.log("\n=== Constraint resultantes ===");
const [result] = await connection.query(`
  SELECT
    CONSTRAINT_NAME as conname,
    CONCAT('FOREIGN KEY (', COLUMN_NAME, ') REFERENCES ', REFERENCED_TABLE_NAME, '(', REFERENCED_COLUMN_NAME, ')') as def
  FROM information_schema.KEY_COLUMN_USAGE
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME IN ('detalle_ordenes', 'promociones_detalles', 'ordenes')
    AND REFERENCED_TABLE_NAME IS NOT NULL
  ORDER BY TABLE_NAME, CONSTRAINT_NAME
`);

for (const row of result) {
  console.log(`  ${row.conname}: ${row.def}`);
}

await connection.end();
