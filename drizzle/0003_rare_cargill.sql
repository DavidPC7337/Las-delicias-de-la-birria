CREATE TABLE "combo_detalles" (
	"id_combo_detalle" serial PRIMARY KEY NOT NULL,
	"id_combo" integer NOT NULL,
	"id_producto" integer NOT NULL,
	"cantidad" integer DEFAULT 1 NOT NULL,
	"create_date" timestamp DEFAULT now() NOT NULL,
	"create_user_id" integer NOT NULL,
	"update_date" timestamp DEFAULT now() NOT NULL,
	"update_user_id" integer NOT NULL,
	"row_id" bigserial NOT NULL
);
--> statement-breakpoint
CREATE TABLE "combo_multimedia" (
	"id_combo_multimedia" bigserial PRIMARY KEY NOT NULL,
	"id_combo" integer NOT NULL,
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
CREATE TABLE "combos" (
	"id_combo" serial PRIMARY KEY NOT NULL,
	"nombre" varchar(100) NOT NULL,
	"descripcion" text,
	"precio" numeric(10, 2) NOT NULL,
	"vigencia_hasta" date,
	"create_date" timestamp DEFAULT now() NOT NULL,
	"create_user_id" integer NOT NULL,
	"update_date" timestamp DEFAULT now() NOT NULL,
	"update_user_id" integer NOT NULL,
	"row_id" bigserial NOT NULL
);
--> statement-breakpoint
ALTER TABLE "combo_detalles" ADD CONSTRAINT "combo_detalles_id_combo_combos_id_combo_fk" FOREIGN KEY ("id_combo") REFERENCES "public"."combos"("id_combo") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "combo_detalles" ADD CONSTRAINT "combo_detalles_id_producto_productos_id_producto_fk" FOREIGN KEY ("id_producto") REFERENCES "public"."productos"("id_producto") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "combo_detalles" ADD CONSTRAINT "combo_detalles_create_user_id_usuarios_id_usuario_fk" FOREIGN KEY ("create_user_id") REFERENCES "public"."usuarios"("id_usuario") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "combo_detalles" ADD CONSTRAINT "combo_detalles_update_user_id_usuarios_id_usuario_fk" FOREIGN KEY ("update_user_id") REFERENCES "public"."usuarios"("id_usuario") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "combo_multimedia" ADD CONSTRAINT "combo_multimedia_id_combo_combos_id_combo_fk" FOREIGN KEY ("id_combo") REFERENCES "public"."combos"("id_combo") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "combo_multimedia" ADD CONSTRAINT "combo_multimedia_create_user_id_usuarios_id_usuario_fk" FOREIGN KEY ("create_user_id") REFERENCES "public"."usuarios"("id_usuario") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "combo_multimedia" ADD CONSTRAINT "combo_multimedia_update_user_id_usuarios_id_usuario_fk" FOREIGN KEY ("update_user_id") REFERENCES "public"."usuarios"("id_usuario") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "combos" ADD CONSTRAINT "combos_create_user_id_usuarios_id_usuario_fk" FOREIGN KEY ("create_user_id") REFERENCES "public"."usuarios"("id_usuario") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "combos" ADD CONSTRAINT "combos_update_user_id_usuarios_id_usuario_fk" FOREIGN KEY ("update_user_id") REFERENCES "public"."usuarios"("id_usuario") ON DELETE no action ON UPDATE no action;