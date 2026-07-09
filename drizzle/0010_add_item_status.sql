ALTER TABLE "detalle_ordenes" ADD COLUMN "estado_item" varchar(20) DEFAULT 'Pendiente' NOT NULL;
ALTER TABLE "detalle_ordenes" ADD COLUMN "tipo_item" varchar(10) DEFAULT 'comida' NOT NULL;
