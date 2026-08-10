ALTER TABLE `ordenes` ADD `pago_verificado` boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE `usuarios` ADD `debe_cambiar_contrasena` boolean DEFAULT false NOT NULL;