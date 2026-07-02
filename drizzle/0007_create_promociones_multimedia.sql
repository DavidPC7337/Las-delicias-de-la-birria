-- Create promociones_multimedia table
CREATE TABLE IF NOT EXISTS "promociones_multimedia" (
  "id_promocion_multimedia" BIGSERIAL PRIMARY KEY,
  "id_promocion" INTEGER NOT NULL REFERENCES "promociones"("id_promocion") ON DELETE CASCADE,
  "nombre" VARCHAR(150) NOT NULL,
  "descripcion" TEXT,
  "tipo_archivo" VARCHAR(20) NOT NULL,
  "url_recurso" TEXT NOT NULL,
  "alt_text" VARCHAR(255),
  "es_principal" BOOLEAN DEFAULT false,
  "create_date" TIMESTAMP NOT NULL DEFAULT NOW(),
  "create_user_id" INTEGER NOT NULL REFERENCES "usuarios"("id_usuario"),
  "update_date" TIMESTAMP NOT NULL DEFAULT NOW(),
  "update_user_id" INTEGER NOT NULL REFERENCES "usuarios"("id_usuario"),
  "row_id" BIGSERIAL NOT NULL
);
