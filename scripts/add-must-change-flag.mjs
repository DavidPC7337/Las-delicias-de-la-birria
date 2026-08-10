import mysql from "mysql2/promise";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env" });
const connection = await mysql.createConnection(process.env.DATABASE_STRING);

const [columns] = await connection.query(
  `
  SELECT COLUMN_NAME
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'usuarios'
    AND COLUMN_NAME = 'debe_cambiar_contrasena'
  `,
);

if (columns.length > 0) {
  console.log("La columna 'debe_cambiar_contrasena' ya existe. Nada que hacer.");
} else {
  console.log("Agregando columna 'debe_cambiar_contrasena' a 'usuarios'...");
  await connection.query(`
    ALTER TABLE usuarios
    ADD COLUMN debe_cambiar_contrasena TINYINT(1) NOT NULL DEFAULT 0
  `);
  console.log("Columna agregada correctamente.");
}

await connection.end();
