import mysql from "mysql2/promise";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env" });
const connection = await mysql.createConnection(process.env.DATABASE_STRING);

await connection.query(`ALTER TABLE combo_detalles DROP FOREIGN KEY IF EXISTS combo_detalles_id_producto_productos_id_producto_fk`);
await connection.query(`ALTER TABLE combo_detalles ADD CONSTRAINT combo_detalles_id_producto_productos_id_producto_fk FOREIGN KEY (id_producto) REFERENCES productos(id_producto) ON DELETE CASCADE`);

console.log("OK");

const [result] = await connection.query(`
  SELECT
    CONSTRAINT_NAME as conname,
    CONCAT('FOREIGN KEY (', COLUMN_NAME, ') REFERENCES ', REFERENCED_TABLE_NAME, '(', REFERENCED_COLUMN_NAME, ')') as def
  FROM information_schema.KEY_COLUMN_USAGE
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'combo_detalles'
    AND REFERENCED_TABLE_NAME IS NOT NULL
`);
console.table(result);

await connection.end();
