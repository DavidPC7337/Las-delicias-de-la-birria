-- Create remaining tables that don't exist yet
CREATE TABLE IF NOT EXISTS "mesas" (
	"id_mesa" serial PRIMARY KEY NOT NULL,
	"codigo" varchar(20) NOT NULL,
	"capacidad" integer DEFAULT 1 NOT NULL,
	"estado" varchar(20) DEFAULT 'Libre' NOT NULL,
	"id_sucursal" integer NOT NULL,
	"create_date" timestamp DEFAULT now() NOT NULL,
	"create_user_id" integer NOT NULL,
	"update_date" timestamp DEFAULT now() NOT NULL,
	"update_user_id" integer NOT NULL,
	"row_id" bigserial NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "promociones" (
	"id_promocion" serial PRIMARY KEY NOT NULL,
	"nombre" varchar(100) NOT NULL,
	"descripcion" text,
	"tipo_descuento" varchar(20) DEFAULT 'Porcentaje' NOT NULL,
	"valor_descuento" numeric(10, 2) NOT NULL,
	"vigencia_inicio" timestamp DEFAULT now() NOT NULL,
	"vigencia_fin" timestamp NOT NULL,
	"create_date" timestamp DEFAULT now() NOT NULL,
	"create_user_id" integer NOT NULL,
	"update_date" timestamp DEFAULT now() NOT NULL,
	"update_user_id" integer NOT NULL,
	"row_id" bigserial NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "sucursal_multimedia" (
	"id_sucursal_multimedia" bigserial PRIMARY KEY NOT NULL,
	"id_sucursal" integer NOT NULL,
	"nombre" varchar(150) NOT NULL,
	"descripcion" text,
	"tipo_archivo" varchar(20) NOT NULL,
	"url_recurso" text NOT NULL,
	"alt_text" varchar(255),
	"es_principal" boolean DEFAULT false,
	"create_date" timestamp DEFAULT now() NOT NULL,
	"create_user_id" integer NOT NULL,
	"update_date" timestamp DEFAULT now() NOT NULL,
	"update_user_id" integer NOT NULL,
	"row_id" bigserial NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "producto_sucursal" (
	"id_producto_sucursal" serial PRIMARY KEY NOT NULL,
	"id_producto" integer NOT NULL,
	"id_sucursal" integer NOT NULL,
	"precio_ajustado" numeric(10, 2),
	"disponible" boolean DEFAULT true NOT NULL,
	"create_date" timestamp DEFAULT now() NOT NULL,
	"create_user_id" integer NOT NULL,
	"update_date" timestamp DEFAULT now() NOT NULL,
	"update_user_id" integer NOT NULL,
	"row_id" bigserial NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "topping_sucursal" (
	"id_topping_sucursal" serial PRIMARY KEY NOT NULL,
	"id_topping" integer NOT NULL,
	"id_sucursal" integer NOT NULL,
	"disponible" boolean DEFAULT true NOT NULL,
	"create_date" timestamp DEFAULT now() NOT NULL,
	"create_user_id" integer NOT NULL,
	"update_date" timestamp DEFAULT now() NOT NULL,
	"update_user_id" integer NOT NULL,
	"row_id" bigserial NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "combo_sucursal" (
	"id_combo_sucursal" serial PRIMARY KEY NOT NULL,
	"id_combo" integer NOT NULL,
	"id_sucursal" integer NOT NULL,
	"disponible" boolean DEFAULT true NOT NULL,
	"create_date" timestamp DEFAULT now() NOT NULL,
	"create_user_id" integer NOT NULL,
	"update_date" timestamp DEFAULT now() NOT NULL,
	"update_user_id" integer NOT NULL,
	"row_id" bigserial NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "promocion_sucursal" (
	"id_promocion_sucursal" serial PRIMARY KEY NOT NULL,
	"id_promocion" integer NOT NULL,
	"id_sucursal" integer NOT NULL,
	"create_date" timestamp DEFAULT now() NOT NULL,
	"create_user_id" integer NOT NULL,
	"update_date" timestamp DEFAULT now() NOT NULL,
	"update_user_id" integer NOT NULL,
	"row_id" bigserial NOT NULL
);

-- Seed reference data
INSERT INTO "usuarios" ("id_usuario", "nombre", "corrreo", "passwordHash", "rol", "create_date", "update_date")
VALUES (1, 'Admin', 'admin@lasdelicias.com', '$2b$10$dummyhashfordevelopmentonly1234567890abcdef', 'Administrador', now(), now())
ON CONFLICT ("id_usuario") DO NOTHING;
--> statement-breakpoint
INSERT INTO "empresas" ("id_empresa", "nombre_comercial", "razon_social", "rfc", "whatsapp", "domicilio_fiscal", "create_user_id", "update_user_id")
VALUES (1, 'Las Delicias de la Birria', 'Las Delicias de la Birria SA de CV', 'LDB200101AAA', '521234567890', 'Calle Principal #123, Centro', 1, 1)
ON CONFLICT ("id_empresa") DO NOTHING;
--> statement-breakpoint
INSERT INTO "sucursal" ("id_sucursal", "id_empresa", "nombre", "whatsapp", "calle", "colonia", "codigo_postal", "create_user_id", "update_user_id")
VALUES (1, 1, 'Sucursal Principal', '521234567890', 'Av. Principal #456', 'Centro', '20000', 1, 1)
ON CONFLICT ("id_sucursal") DO NOTHING;
