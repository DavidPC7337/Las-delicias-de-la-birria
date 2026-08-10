import mysql from "mysql2/promise";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env" });
const connection = await mysql.createConnection(process.env.DATABASE_STRING);

const [result] = await connection.query(`
  SELECT
    CONSTRAINT_NAME as conname,
    CONCAT('FOREIGN KEY (', COLUMN_NAME, ') REFERENCES ', REFERENCED_TABLE_NAME, '(', REFERENCED_COLUMN_NAME, ')',
      ON_UPDATE_RESTRICT, ON_DELETE_RESTRICT) as def
  FROM information_schema.KEY_COLUMN_USAGE
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME IN ('detalle_ordenes', 'promociones_detalles', 'ordenes')
    AND REFERENCED_TABLE_NAME IS NOT NULL
  ORDER BY TABLE_NAME, CONSTRAINT_NAME
`);
console.table(result);

await connection.end();
