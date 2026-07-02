CREATE TABLE IF NOT EXISTS "grupos_toppings" (
	"id_grupo" serial PRIMARY KEY NOT NULL,
	"nombre" varchar(100) NOT NULL,
	"descripcion" varchar(255),
	"min_seleccionados" integer DEFAULT 0 NOT NULL,
	"create_date" timestamp DEFAULT now() NOT NULL,
	"create_user_id" integer NOT NULL,
	"update_date" timestamp DEFAULT now() NOT NULL,
	"update_user_id" integer NOT NULL,
	"row_id" bigserial NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "producto_grupos_toppings" (
	"id_producto" integer NOT NULL,
	"id_grupo" integer NOT NULL,
	"create_date" timestamp DEFAULT now() NOT NULL,
	"create_user_id" integer NOT NULL,
	"update_date" timestamp DEFAULT now() NOT NULL,
	"update_user_id" integer NOT NULL,
	"row_id" bigserial NOT NULL,
	CONSTRAINT "producto_grupos_toppings_id_producto_id_grupo_pk" PRIMARY KEY("id_producto","id_grupo")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "producto_multimedia" (
	"id_producto_multimedia" bigserial PRIMARY KEY NOT NULL,
	"id_producto" integer NOT NULL,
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
CREATE TABLE IF NOT EXISTS "toppings" (
	"id_topping" serial PRIMARY KEY NOT NULL,
	"id_grupo" integer NOT NULL,
	"nombre" varchar(100) NOT NULL,
	"descripcion" varchar(255),
	"precio_extra" numeric(10, 2) DEFAULT '0' NOT NULL,
	"vigencia_hasta" date,
	"create_date" timestamp DEFAULT now() NOT NULL,
	"create_user_id" integer NOT NULL,
	"update_date" timestamp DEFAULT now() NOT NULL,
	"update_user_id" integer NOT NULL,
	"row_id" bigserial NOT NULL
);
--> statement-breakpoint
DO $$ BEGIN
  ALTER TABLE "grupos_toppings" ADD CONSTRAINT "grupos_toppings_create_user_id_usuarios_id_usuario_fk" FOREIGN KEY ("create_user_id") REFERENCES "public"."usuarios"("id_usuario") ON DELETE no action ON UPDATE no action;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
--> statement-breakpoint
DO $$ BEGIN
  ALTER TABLE "grupos_toppings" ADD CONSTRAINT "grupos_toppings_update_user_id_usuarios_id_usuario_fk" FOREIGN KEY ("update_user_id") REFERENCES "public"."usuarios"("id_usuario") ON DELETE no action ON UPDATE no action;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
--> statement-breakpoint
DO $$ BEGIN
  ALTER TABLE "producto_grupos_toppings" ADD CONSTRAINT "producto_grupos_toppings_id_producto_productos_id_producto_fk" FOREIGN KEY ("id_producto") REFERENCES "public"."productos"("id_producto") ON DELETE cascade ON UPDATE no action;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
--> statement-breakpoint
DO $$ BEGIN
  ALTER TABLE "producto_grupos_toppings" ADD CONSTRAINT "producto_grupos_toppings_id_grupo_grupos_toppings_id_grupo_fk" FOREIGN KEY ("id_grupo") REFERENCES "public"."grupos_toppings"("id_grupo") ON DELETE cascade ON UPDATE no action;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
--> statement-breakpoint
DO $$ BEGIN
  ALTER TABLE "producto_grupos_toppings" ADD CONSTRAINT "producto_grupos_toppings_create_user_id_usuarios_id_usuario_fk" FOREIGN KEY ("create_user_id") REFERENCES "public"."usuarios"("id_usuario") ON DELETE no action ON UPDATE no action;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
--> statement-breakpoint
DO $$ BEGIN
  ALTER TABLE "producto_grupos_toppings" ADD CONSTRAINT "producto_grupos_toppings_update_user_id_usuarios_id_usuario_fk" FOREIGN KEY ("update_user_id") REFERENCES "public"."usuarios"("id_usuario") ON DELETE no action ON UPDATE no action;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
--> statement-breakpoint
DO $$ BEGIN
  ALTER TABLE "producto_multimedia" ADD CONSTRAINT "producto_multimedia_id_producto_productos_id_producto_fk" FOREIGN KEY ("id_producto") REFERENCES "public"."productos"("id_producto") ON DELETE cascade ON UPDATE no action;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
--> statement-breakpoint
DO $$ BEGIN
  ALTER TABLE "producto_multimedia" ADD CONSTRAINT "producto_multimedia_create_user_id_usuarios_id_usuario_fk" FOREIGN KEY ("create_user_id") REFERENCES "public"."usuarios"("id_usuario") ON DELETE no action ON UPDATE no action;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
--> statement-breakpoint
DO $$ BEGIN
  ALTER TABLE "producto_multimedia" ADD CONSTRAINT "producto_multimedia_update_user_id_usuarios_id_usuario_fk" FOREIGN KEY ("update_user_id") REFERENCES "public"."usuarios"("id_usuario") ON DELETE no action ON UPDATE no action;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
--> statement-breakpoint
DO $$ BEGIN
  ALTER TABLE "toppings" ADD CONSTRAINT "toppings_id_grupo_grupos_toppings_id_grupo_fk" FOREIGN KEY ("id_grupo") REFERENCES "public"."grupos_toppings"("id_grupo") ON DELETE cascade ON UPDATE no action;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
--> statement-breakpoint
DO $$ BEGIN
  ALTER TABLE "toppings" ADD CONSTRAINT "toppings_create_user_id_usuarios_id_usuario_fk" FOREIGN KEY ("create_user_id") REFERENCES "public"."usuarios"("id_usuario") ON DELETE no action ON UPDATE no action;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
--> statement-breakpoint
DO $$ BEGIN
  ALTER TABLE "toppings" ADD CONSTRAINT "toppings_update_user_id_usuarios_id_usuario_fk" FOREIGN KEY ("update_user_id") REFERENCES "public"."usuarios"("id_usuario") ON DELETE no action ON UPDATE no action;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
