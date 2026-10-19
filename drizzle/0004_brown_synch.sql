ALTER TABLE `ordenes` ADD `entrega_estimada` datetime;--> statement-breakpoint
ALTER TABLE `sucursal` ADD `tiempo_preparacion_min` int DEFAULT 25 NOT NULL;--> statement-breakpoint
ALTER TABLE `sucursal` ADD `minutos_por_pedido_en_cola` int DEFAULT 5 NOT NULL;