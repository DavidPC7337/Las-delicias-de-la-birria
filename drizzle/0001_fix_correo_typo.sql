ALTER TABLE `usuarios` RENAME COLUMN `corrreo` TO `correo`;--> statement-breakpoint
ALTER TABLE `usuarios` DROP INDEX `usuarios_corrreo_unique`;--> statement-breakpoint
ALTER TABLE `usuarios` ADD CONSTRAINT `usuarios_correo_unique` UNIQUE(`correo`);
