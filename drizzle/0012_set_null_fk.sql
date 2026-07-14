-- Fix detalle_ordenes foreign keys to use ON DELETE SET NULL
ALTER TABLE "detalle_ordenes" DROP CONSTRAINT "detalle_ordenes_id_producto_productos_id_producto_fk";
ALTER TABLE "detalle_ordenes" ADD CONSTRAINT "detalle_ordenes_id_producto_productos_id_producto_fk" FOREIGN KEY ("id_producto") REFERENCES "public"."productos"("id_producto") ON DELETE set null ON UPDATE no action;

ALTER TABLE "detalle_ordenes" DROP CONSTRAINT "detalle_ordenes_id_combo_combos_id_combo_fk";
ALTER TABLE "detalle_ordenes" ADD CONSTRAINT "detalle_ordenes_id_combo_combos_id_combo_fk" FOREIGN KEY ("id_combo") REFERENCES "public"."combos"("id_combo") ON DELETE set null ON UPDATE no action;

ALTER TABLE "detalle_ordenes" DROP CONSTRAINT "detalle_ordenes_id_topping_toppings_id_topping_fk";
ALTER TABLE "detalle_ordenes" ADD CONSTRAINT "detalle_ordenes_id_topping_toppings_id_topping_fk" FOREIGN KEY ("id_topping") REFERENCES "public"."toppings"("id_topping") ON DELETE set null ON UPDATE no action;

-- Fix promociones_detalles foreign keys to use ON DELETE SET NULL
DO $$ BEGIN
  ALTER TABLE "promociones_detalles" DROP CONSTRAINT "promociones_detalles_id_producto_fk";
EXCEPTION WHEN undefined_object THEN NULL;
END $$;
DO $$ BEGIN
  ALTER TABLE "promociones_detalles" ADD CONSTRAINT "promociones_detalles_id_producto_fk" FOREIGN KEY ("id_producto") REFERENCES "public"."productos"("id_producto") ON DELETE set null;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TABLE "promociones_detalles" DROP CONSTRAINT "promociones_detalles_id_combo_fk";
EXCEPTION WHEN undefined_object THEN NULL;
END $$;
DO $$ BEGIN
  ALTER TABLE "promociones_detalles" ADD CONSTRAINT "promociones_detalles_id_combo_fk" FOREIGN KEY ("id_combo") REFERENCES "public"."combos"("id_combo") ON DELETE set null;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- Fix ordenes foreign key to use ON DELETE SET NULL for promocion
DO $$ BEGIN
  ALTER TABLE "ordenes" DROP CONSTRAINT "ordenes_id_promocion_fk";
EXCEPTION WHEN undefined_object THEN NULL;
END $$;
DO $$ BEGIN
  ALTER TABLE "ordenes" ADD CONSTRAINT "ordenes_id_promocion_fk" FOREIGN KEY ("id_promocion") REFERENCES "public"."promociones"("id_promocion") ON DELETE set null ON UPDATE no action;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- Fix combo_detalles foreign key to CASCADE on producto delete (id_producto is NOT NULL)
ALTER TABLE "combo_detalles" DROP CONSTRAINT IF EXISTS "combo_detalles_id_producto_productos_id_producto_fk";
ALTER TABLE "combo_detalles" ADD CONSTRAINT "combo_detalles_id_producto_productos_id_producto_fk" FOREIGN KEY ("id_producto") REFERENCES "public"."productos"("id_producto") ON DELETE cascade;
