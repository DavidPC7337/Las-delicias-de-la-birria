import dotenv from "dotenv";
dotenv.config();
import mysql from "mysql2/promise";

const connection = await mysql.createConnection(process.env.DATABASE_STRING);

const [tables] = await connection.query("SELECT table_name FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name = 'promociones_detalles'");
console.log("Table exists:", tables.length > 0);

if (tables.length === 0) {
  console.log("Creating table...");
  await connection.query(`
    CREATE TABLE IF NOT EXISTS promociones_detalles (
      id_promocion_detalle INT AUTO_INCREMENT PRIMARY KEY,
      id_promocion INT NOT NULL,
      id_producto INT,
      id_combo INT,
      cantidad INT DEFAULT 1 NOT NULL,
      create_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      create_user_id INT NOT NULL,
      update_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      update_user_id INT NOT NULL,
      row_id BIGINT NOT NULL
    );
  `);
  console.log("Table created successfully!");
} else {
  console.log("Table already exists.");
}

const [cols] = await connection.query("SELECT column_name FROM information_schema.columns WHERE table_name = 'promociones_detalles' ORDER BY ordinal_position");
console.log("Columns:", cols.map(c => c.column_name).join(", "));

await connection.end();
