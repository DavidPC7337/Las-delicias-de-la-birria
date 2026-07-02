CREATE TABLE IF NOT EXISTS "ordenes" (
	"id_orden" bigserial PRIMARY KEY NOT NULL,
	"id_sucursal" integer NOT NULL,
	"id_cliente" integer NOT NULL,
	"id_direccion" integer,
	"id_mesa" integer,
	"id_repartidor" integer,
	"id_promocion" integer,
	"subtotal" numeric(10, 2) NOT NULL,
	"descuento" numeric(10, 2) DEFAULT '0' NOT NULL,
	"total" numeric(10, 2) NOT NULL,
	"tipo_entrega" varchar(30) NOT NULL,
	"estado_orden" varchar(30) DEFAULT 'Recibida' NOT NULL,
	"numero_comensales" integer DEFAULT 1 NOT NULL,
	"create_date" timestamp DEFAULT now() NOT NULL,
	"create_user_id" integer NOT NULL,
	"update_date" timestamp DEFAULT now() NOT NULL,
	"update_user_id" integer NOT NULL,
	"row_id" bigserial NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "detalle_ordenes" (
	"id_detalle" bigserial PRIMARY KEY NOT NULL,
	"id_orden" integer NOT NULL,
	"id_producto" integer,
	"id_combo" integer,
	"id_topping" integer,
	"id_detalle_padre" integer,
	"cantidad" integer NOT NULL,
	"precio_unitario" numeric(10, 2) NOT NULL,
	"subtotal" numeric(10, 2) NOT NULL,
	"create_date" timestamp DEFAULT now() NOT NULL,
	"create_user_id" integer NOT NULL,
	"update_date" timestamp DEFAULT now() NOT NULL,
	"update_user_id" integer NOT NULL,
	"row_id" bigserial NOT NULL
);
--> statement-breakpoint
ALTER TABLE "ordenes" ADD CONSTRAINT "ordenes_id_sucursal_sucursal_id_sucursal_fk" FOREIGN KEY ("id_sucursal") REFERENCES "public"."sucursal"("id_sucursal") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ordenes" ADD CONSTRAINT "ordenes_id_cliente_clientes_id_cliente_fk" FOREIGN KEY ("id_cliente") REFERENCES "public"."clientes"("id_cliente") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ordenes" ADD CONSTRAINT "ordenes_id_direccion_direcciones_clientes_id_direccion_fk" FOREIGN KEY ("id_direccion") REFERENCES "public"."direcciones_clientes"("id_direccion") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "ordenes" ADD CONSTRAINT "ordenes_id_mesa_fk" FOREIGN KEY ("id_mesa") REFERENCES "public"."mesas"("id_mesa") ON DELETE no action ON UPDATE no action;
EXCEPTION WHEN undefined_table THEN NULL;
END $$;
--> statement-breakpoint
ALTER TABLE "ordenes" ADD CONSTRAINT "ordenes_id_repartidor_usuarios_id_usuario_fk" FOREIGN KEY ("id_repartidor") REFERENCES "public"."usuarios"("id_usuario") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "ordenes" ADD CONSTRAINT "ordenes_id_promocion_fk" FOREIGN KEY ("id_promocion") REFERENCES "public"."promociones"("id_promocion") ON DELETE no action ON UPDATE no action;
EXCEPTION WHEN undefined_table THEN NULL;
END $$;
--> statement-breakpoint
ALTER TABLE "ordenes" ADD CONSTRAINT "ordenes_create_user_id_usuarios_id_usuario_fk" FOREIGN KEY ("create_user_id") REFERENCES "public"."usuarios"("id_usuario") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ordenes" ADD CONSTRAINT "ordenes_update_user_id_usuarios_id_usuario_fk" FOREIGN KEY ("update_user_id") REFERENCES "public"."usuarios"("id_usuario") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "detalle_ordenes" ADD CONSTRAINT "detalle_ordenes_id_orden_ordenes_id_orden_fk" FOREIGN KEY ("id_orden") REFERENCES "public"."ordenes"("id_orden") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "detalle_ordenes" ADD CONSTRAINT "detalle_ordenes_id_producto_productos_id_producto_fk" FOREIGN KEY ("id_producto") REFERENCES "public"."productos"("id_producto") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "detalle_ordenes" ADD CONSTRAINT "detalle_ordenes_id_combo_combos_id_combo_fk" FOREIGN KEY ("id_combo") REFERENCES "public"."combos"("id_combo") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "detalle_ordenes" ADD CONSTRAINT "detalle_ordenes_id_topping_toppings_id_topping_fk" FOREIGN KEY ("id_topping") REFERENCES "public"."toppings"("id_topping") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "detalle_ordenes" ADD CONSTRAINT "detalle_ordenes_id_detalle_padre_detalle_ordenes_id_detalle_fk" FOREIGN KEY ("id_detalle_padre") REFERENCES "public"."detalle_ordenes"("id_detalle") ON DELETE cascade ON UPDATE no action;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
--> statement-breakpoint
ALTER TABLE "detalle_ordenes" ADD CONSTRAINT "detalle_ordenes_create_user_id_usuarios_id_usuario_fk" FOREIGN KEY ("create_user_id") REFERENCES "public"."usuarios"("id_usuario") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "detalle_ordenes" ADD CONSTRAINT "detalle_ordenes_update_user_id_usuarios_id_usuario_fk" FOREIGN KEY ("update_user_id") REFERENCES "public"."usuarios"("id_usuario") ON DELETE no action ON UPDATE no action;
