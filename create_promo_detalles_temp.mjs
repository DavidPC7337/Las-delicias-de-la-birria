import { neon } from "@neondatabase/serverless";
const sql = neon("postgresql://neondb_owner:npg_hM7qlTb6JYhs@ep-royal-smoke-a5x4w4o3-pooler.us-east-1.aws.neon.tech/neondb?sslmode=require");

await sql`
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
`;

console.log("Table promociones_detalles created successfully");

const [r] = await sql`SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'promociones_detalles')`;
console.log("Exists:", r.exists);
