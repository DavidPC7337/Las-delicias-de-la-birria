import mysql from "mysql2/promise";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env" });
const connection = await mysql.createConnection(process.env.DATABASE_STRING);

const [result] = await connection.query(`
  SELECT
    TABLE_NAME as table_name,
    CONSTRAINT_NAME as conname,
    CONCAT('FOREIGN KEY (', COLUMN_NAME, ') REFERENCES ', REFERENCED_TABLE_NAME, '(', REFERENCED_COLUMN_NAME, ')') AS def
  FROM information_schema.KEY_COLUMN_USAGE
  WHERE TABLE_SCHEMA = DATABASE()
    AND REFERENCED_TABLE_NAME = 'productos'
  ORDER BY TABLE_NAME, CONSTRAINT_NAME
`);
console.table(result);

await connection.end();
