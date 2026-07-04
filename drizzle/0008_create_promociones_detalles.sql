CREATE TABLE IF NOT EXISTS "promociones_detalles" (
  "id_promocion_detalle" SERIAL PRIMARY KEY,
  "id_promocion" INTEGER NOT NULL REFERENCES "promociones"("id_promocion") ON DELETE CASCADE,
  "id_producto" INTEGER REFERENCES "productos"("id_producto"),
  "id_combo" INTEGER REFERENCES "combos"("id_combo"),
  "cantidad" INTEGER DEFAULT 1 NOT NULL,
  "create_date" TIMESTAMP NOT NULL DEFAULT NOW(),
  "create_user_id" INTEGER NOT NULL REFERENCES "usuarios"("id_usuario"),
  "update_date" TIMESTAMP NOT NULL DEFAULT NOW(),
  "update_user_id" INTEGER NOT NULL REFERENCES "usuarios"("id_usuario"),
  "row_id" BIGSERIAL NOT NULL
);
