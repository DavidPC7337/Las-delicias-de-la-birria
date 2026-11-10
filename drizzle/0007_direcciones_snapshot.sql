ALTER TABLE `ordenes` DROP FOREIGN KEY `ordenes_id_direccion_direcciones_clientes_id_direccion_fk`;
--> statement-breakpoint
ALTER TABLE `direcciones_clientes` ADD `principal_cliente` int GENERATED ALWAYS AS (IF(`es_principal`, `id_cliente`, NULL)) STORED;--> statement-breakpoint
ALTER TABLE `ordenes` ADD `direccion_alias` varchar(50);--> statement-breakpoint
ALTER TABLE `ordenes` ADD `direccion_calle` varchar(150);--> statement-breakpoint
ALTER TABLE `ordenes` ADD `direccion_numero_exterior` varchar(20);--> statement-breakpoint
ALTER TABLE `ordenes` ADD `direccion_numero_interior` varchar(20);--> statement-breakpoint
ALTER TABLE `ordenes` ADD `direccion_colonia` varchar(100);--> statement-breakpoint
ALTER TABLE `ordenes` ADD `direccion_codigo_postal` varchar(10);--> statement-breakpoint
ALTER TABLE `ordenes` ADD `direccion_referencias` text;--> statement-breakpoint
ALTER TABLE `ordenes` ADD `direccion_url_maps` text;--> statement-breakpoint
ALTER TABLE `direcciones_clientes` ADD CONSTRAINT `direcciones_clientes_principal_unique` UNIQUE(`principal_cliente`);--> statement-breakpoint
ALTER TABLE `ordenes` ADD CONSTRAINT `ordenes_id_direccion_direcciones_clientes_id_direccion_fk` FOREIGN KEY (`id_direccion`) REFERENCES `direcciones_clientes`(`id_direccion`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint

-- Rellena la copia de las órdenes existentes con la dirección que tenían enlazada.
UPDATE `ordenes` o
JOIN `direcciones_clientes` d ON d.`id_direccion` = o.`id_direccion`
SET o.`direccion_alias` = d.`alias_direccion`,
    o.`direccion_calle` = d.`calle`,
    o.`direccion_numero_exterior` = d.`numero_exterior`,
    o.`direccion_numero_interior` = d.`numero_interior`,
    o.`direccion_colonia` = d.`colonia`,
    o.`direccion_codigo_postal` = d.`codigo_postal`,
    o.`direccion_referencias` = d.`referencias`,
    o.`direccion_url_maps` = d.`url_maps`;
