import pg from "pg";

const client = new pg.Client({ connectionString: "postgresql://birria:birria123@localhost:5432/las_delicias_birria" });
await client.connect();

await client.query(`
  CREATE TABLE IF NOT EXISTS promociones_detalles (
    id_promocion_detalle SERIAL PRIMARY KEY,
    id_promocion INTEGER NOT NULL REFERENCES promociones(id_promocion) ON DELETE CASCADE,
    id_producto INTEGER REFERENCES productos(id_producto),
    id_combo INTEGER REFERENCES combos(id_combo),
    cantidad INTEGER NOT NULL DEFAULT 1,
    create_date TIMESTAMP NOT NULL DEFAULT NOW(),
    create_user_id INTEGER NOT NULL REFERENCES usuarios(id_usuario),
    update_date TIMESTAMP NOT NULL DEFAULT NOW(),
    update_user_id INTEGER NOT NULL REFERENCES usuarios(id_usuario),
    row_id BIGSERIAL NOT NULL
  );
`);

console.log("Table promociones_detalles created successfully");

const [r] = (await client.query("SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'promociones_detalles')")).rows;
console.log("Exists:", r.exists);

await client.end();
