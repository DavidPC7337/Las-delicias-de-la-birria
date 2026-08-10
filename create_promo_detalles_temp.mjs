import mysql from "mysql2/promise";

const connection = await mysql.createConnection("mysql://birria_user:birria123@localhost:3306/las_delicias_birria");

await connection.query(`
  CREATE TABLE IF NOT EXISTS promociones_detalles (
    id_promocion_detalle INT AUTO_INCREMENT PRIMARY KEY,
    id_promocion INT NOT NULL,
    id_producto INT,
    id_combo INT,
    cantidad INT NOT NULL DEFAULT 1,
    create_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    create_user_id INT NOT NULL,
    update_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    update_user_id INT NOT NULL,
    row_id BIGINT NOT NULL
  );
`);

console.log("Table promociones_detalles created successfully");

const [tables] = await connection.query("SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'promociones_detalles') AS `exists`");
console.log("Exists:", tables[0].exists);

await connection.end();
