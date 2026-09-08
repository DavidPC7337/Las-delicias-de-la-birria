ALTER TABLE `ordenes` ADD `fecha_estado` timestamp DEFAULT (now()) NOT NULL;

UPDATE `ordenes` SET `fecha_estado` = `update_date`;