CREATE TABLE `reportes` (
	`id_reporte` int AUTO_INCREMENT NOT NULL,
	`id_cliente` int NOT NULL,
	`id_orden` bigint,
	`tipo` enum('pedido_incorrecto','pedido_tardio','problema_pago','problema_web','otro') NOT NULL,
	`descripcion` varchar(1000) NOT NULL,
	`estado` enum('pendiente','en_revision','resuelto') NOT NULL DEFAULT 'pendiente',
	`respuesta_admin` varchar(1000),
	`create_date` timestamp NOT NULL DEFAULT (now()),
	`update_date` timestamp NOT NULL DEFAULT (now()),
	`update_user_id` bigint,
	CONSTRAINT `reportes_id_reporte` PRIMARY KEY(`id_reporte`),
	CONSTRAINT `reportes_descripcion_longitud` CHECK(char_length(`descripcion`) BETWEEN 10 AND 1000)
);
--> statement-breakpoint
ALTER TABLE `reportes` ADD CONSTRAINT `reportes_id_cliente_clientes_id_cliente_fk` FOREIGN KEY (`id_cliente`) REFERENCES `clientes`(`id_cliente`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `reportes` ADD CONSTRAINT `reportes_id_orden_ordenes_id_orden_fk` FOREIGN KEY (`id_orden`) REFERENCES `ordenes`(`id_orden`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `reportes` ADD CONSTRAINT `reportes_update_user_id_usuarios_id_usuario_fk` FOREIGN KEY (`update_user_id`) REFERENCES `usuarios`(`id_usuario`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `reportes_cliente_fecha_idx` ON `reportes` (`id_cliente`,`create_date`);--> statement-breakpoint
CREATE INDEX `reportes_estado_fecha_idx` ON `reportes` (`estado`,`create_date`);