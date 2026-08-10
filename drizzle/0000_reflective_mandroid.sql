CREATE TABLE `categorias` (
	`id_categoria` int AUTO_INCREMENT NOT NULL,
	`nombre` varchar(100) NOT NULL,
	`descripcion` varchar(255),
	`tipo_categoria` varchar(10) NOT NULL DEFAULT 'comida',
	`create_date` timestamp NOT NULL DEFAULT (now()),
	`create_user_id` int NOT NULL,
	`update_date` timestamp NOT NULL DEFAULT (now()),
	`update_user_id` int NOT NULL,
	`row_id` bigint,
	CONSTRAINT `categorias_id_categoria` PRIMARY KEY(`id_categoria`),
	CONSTRAINT `categorias_nombre_unique` UNIQUE(`nombre`)
);
--> statement-breakpoint
CREATE TABLE `clientes` (
	`id_cliente` int AUTO_INCREMENT NOT NULL,
	`nombre` varchar(100) NOT NULL,
	`apellido_paterno` varchar(100) NOT NULL,
	`apellido_materno` varchar(100),
	`telefono` varchar(20) NOT NULL,
	`correo` varchar(255) NOT NULL,
	`password_hash` varchar(255) NOT NULL,
	`esta_activo` boolean NOT NULL DEFAULT true,
	`create_date` timestamp NOT NULL DEFAULT (now()),
	`create_user_id` int NOT NULL,
	`update_date` timestamp NOT NULL DEFAULT (now()),
	`update_user_id` int NOT NULL,
	`row_id` bigint,
	CONSTRAINT `clientes_id_cliente` PRIMARY KEY(`id_cliente`),
	CONSTRAINT `clientes_correo_unique` UNIQUE(`correo`)
);
--> statement-breakpoint
CREATE TABLE `combo_detalles` (
	`id_combo_detalle` int AUTO_INCREMENT NOT NULL,
	`id_combo` int NOT NULL,
	`id_producto` int NOT NULL,
	`cantidad` int NOT NULL DEFAULT 1,
	`create_date` timestamp NOT NULL DEFAULT (now()),
	`create_user_id` int NOT NULL,
	`update_date` timestamp NOT NULL DEFAULT (now()),
	`update_user_id` int NOT NULL,
	`row_id` bigint,
	CONSTRAINT `combo_detalles_id_combo_detalle` PRIMARY KEY(`id_combo_detalle`)
);
--> statement-breakpoint
CREATE TABLE `combo_multimedia` (
	`id_combo_multimedia` bigint AUTO_INCREMENT NOT NULL,
	`id_combo` int NOT NULL,
	`nombre` varchar(150) NOT NULL,
	`descripcion` text,
	`tipo_archivo` varchar(20) NOT NULL,
	`url_recurso` text NOT NULL,
	`alt_text` varchar(255),
	`es_principal` boolean DEFAULT false,
	`create_date` timestamp NOT NULL DEFAULT (now()),
	`create_user_id` int NOT NULL,
	`update_date` timestamp NOT NULL DEFAULT (now()),
	`update_user_id` int NOT NULL,
	`row_id` bigint,
	CONSTRAINT `combo_multimedia_id_combo_multimedia` PRIMARY KEY(`id_combo_multimedia`)
);
--> statement-breakpoint
CREATE TABLE `combos` (
	`id_combo` int AUTO_INCREMENT NOT NULL,
	`nombre` varchar(100) NOT NULL,
	`descripcion` text,
	`precio` decimal(10,2) NOT NULL,
	`vigencia_hasta` date,
	`create_date` timestamp NOT NULL DEFAULT (now()),
	`create_user_id` int NOT NULL,
	`update_date` timestamp NOT NULL DEFAULT (now()),
	`update_user_id` int NOT NULL,
	`row_id` bigint,
	CONSTRAINT `combos_id_combo` PRIMARY KEY(`id_combo`)
);
--> statement-breakpoint
CREATE TABLE `combo_sucursal` (
	`id_combo_sucursal` int AUTO_INCREMENT NOT NULL,
	`id_combo` int NOT NULL,
	`id_sucursal` int NOT NULL,
	`disponible` boolean NOT NULL DEFAULT true,
	`create_date` timestamp NOT NULL DEFAULT (now()),
	`create_user_id` int NOT NULL,
	`update_date` timestamp NOT NULL DEFAULT (now()),
	`update_user_id` int NOT NULL,
	`row_id` bigint,
	CONSTRAINT `combo_sucursal_id_combo_sucursal` PRIMARY KEY(`id_combo_sucursal`)
);
--> statement-breakpoint
CREATE TABLE `detalle_ordenes` (
	`id_detalle` bigint AUTO_INCREMENT NOT NULL,
	`id_orden` int NOT NULL,
	`id_producto` int,
	`id_combo` int,
	`id_topping` int,
	`id_detalle_padre` int,
	`cantidad` int NOT NULL,
	`precio_unitario` decimal(10,2) NOT NULL,
	`subtotal` decimal(10,2) NOT NULL,
	`estado_item` varchar(20) NOT NULL DEFAULT 'Pendiente',
	`tipo_item` varchar(10) NOT NULL DEFAULT 'comida',
	`create_date` timestamp NOT NULL DEFAULT (now()),
	`create_user_id` int NOT NULL,
	`update_date` timestamp NOT NULL DEFAULT (now()),
	`update_user_id` int NOT NULL,
	`row_id` bigint,
	CONSTRAINT `detalle_ordenes_id_detalle` PRIMARY KEY(`id_detalle`)
);
--> statement-breakpoint
CREATE TABLE `direcciones_clientes` (
	`id_direccion` int AUTO_INCREMENT NOT NULL,
	`id_cliente` int NOT NULL,
	`alias_direccion` varchar(50),
	`calle` varchar(150) NOT NULL,
	`numero_exterior` varchar(20) NOT NULL,
	`numero_interior` varchar(20),
	`colonia` varchar(100) NOT NULL,
	`codigo_postal` varchar(10) NOT NULL,
	`referencias` text,
	`url_maps` text,
	`es_principal` boolean NOT NULL DEFAULT false,
	`create_date` timestamp NOT NULL DEFAULT (now()),
	`create_user_id` int NOT NULL,
	`update_date` timestamp NOT NULL DEFAULT (now()),
	`update_user_id` int NOT NULL,
	`row_id` bigint,
	CONSTRAINT `direcciones_clientes_id_direccion` PRIMARY KEY(`id_direccion`)
);
--> statement-breakpoint
CREATE TABLE `empresas` (
	`id_empresa` int AUTO_INCREMENT NOT NULL,
	`nombre_comercial` varchar(150) NOT NULL,
	`razon_social` varchar(150),
	`rfc` varchar(13),
	`whatsapp` varchar(20) NOT NULL,
	`domicilio_fiscal` text,
	`create_date` timestamp NOT NULL DEFAULT (now()),
	`create_user_id` int NOT NULL,
	`update_date` timestamp NOT NULL DEFAULT (now()),
	`update_user_id` int NOT NULL,
	`row_id` bigint,
	CONSTRAINT `empresas_id_empresa` PRIMARY KEY(`id_empresa`)
);
--> statement-breakpoint
CREATE TABLE `grupos_toppings` (
	`id_grupo` int AUTO_INCREMENT NOT NULL,
	`nombre` varchar(100) NOT NULL,
	`descripcion` varchar(255),
	`tipo_categoria` varchar(10) NOT NULL DEFAULT 'comida',
	`max_seleccionados` int NOT NULL DEFAULT 0,
	`create_date` timestamp NOT NULL DEFAULT (now()),
	`create_user_id` int NOT NULL,
	`update_date` timestamp NOT NULL DEFAULT (now()),
	`update_user_id` int NOT NULL,
	`row_id` bigint,
	CONSTRAINT `grupos_toppings_id_grupo` PRIMARY KEY(`id_grupo`)
);
--> statement-breakpoint
CREATE TABLE `mesas` (
	`id_mesa` int AUTO_INCREMENT NOT NULL,
	`id_sucursal` int NOT NULL,
	`numero_mesa` int NOT NULL,
	`capacidad` int NOT NULL DEFAULT 4,
	`estado` varchar(30) NOT NULL DEFAULT 'Libre',
	`create_date` timestamp NOT NULL DEFAULT (now()),
	`create_user_id` int NOT NULL,
	`update_date` timestamp NOT NULL DEFAULT (now()),
	`update_user_id` int NOT NULL,
	`row_id` bigint,
	CONSTRAINT `mesas_id_mesa` PRIMARY KEY(`id_mesa`)
);
--> statement-breakpoint
CREATE TABLE `ordenes` (
	`id_orden` bigint AUTO_INCREMENT NOT NULL,
	`id_sucursal` int NOT NULL,
	`id_cliente` int NOT NULL,
	`id_direccion` int,
	`id_mesa` int,
	`id_repartidor` int,
	`id_promocion` int,
	`subtotal` decimal(10,2) NOT NULL,
	`descuento` decimal(10,2) NOT NULL DEFAULT '0',
	`total` decimal(10,2) NOT NULL,
	`tipo_entrega` varchar(30) NOT NULL,
	`estado_orden` varchar(30) NOT NULL DEFAULT 'Recibida',
	`metodo_pago` varchar(20),
	`paga_con` decimal(10,2),
	`numero_comensales` int NOT NULL DEFAULT 1,
	`create_date` timestamp NOT NULL DEFAULT (now()),
	`create_user_id` int NOT NULL,
	`update_date` timestamp NOT NULL DEFAULT (now()),
	`update_user_id` int NOT NULL,
	`row_id` bigint,
	CONSTRAINT `ordenes_id_orden` PRIMARY KEY(`id_orden`)
);
--> statement-breakpoint
CREATE TABLE `producto_grupos_toppings` (
	`id_producto` int NOT NULL,
	`id_grupo` int NOT NULL,
	`create_date` timestamp NOT NULL DEFAULT (now()),
	`create_user_id` int NOT NULL,
	`update_date` timestamp NOT NULL DEFAULT (now()),
	`update_user_id` int NOT NULL,
	`row_id` bigint
);
--> statement-breakpoint
CREATE TABLE `producto_multimedia` (
	`id_producto_multimedia` bigint AUTO_INCREMENT NOT NULL,
	`id_producto` int NOT NULL,
	`nombre` varchar(150) NOT NULL,
	`descripcion` text,
	`tipo_archivo` varchar(20) NOT NULL,
	`url_recurso` text NOT NULL,
	`alt_text` varchar(255),
	`es_principal` boolean DEFAULT false,
	`create_date` timestamp NOT NULL DEFAULT (now()),
	`create_user_id` int NOT NULL,
	`update_date` timestamp NOT NULL DEFAULT (now()),
	`update_user_id` int NOT NULL,
	`row_id` bigint,
	CONSTRAINT `producto_multimedia_id_producto_multimedia` PRIMARY KEY(`id_producto_multimedia`)
);
--> statement-breakpoint
CREATE TABLE `producto_sucursal` (
	`id_producto_sucursal` int AUTO_INCREMENT NOT NULL,
	`id_producto` int NOT NULL,
	`id_sucursal` int NOT NULL,
	`disponible` boolean NOT NULL DEFAULT true,
	`create_date` timestamp NOT NULL DEFAULT (now()),
	`create_user_id` int NOT NULL,
	`update_date` timestamp NOT NULL DEFAULT (now()),
	`update_user_id` int NOT NULL,
	`row_id` bigint,
	CONSTRAINT `producto_sucursal_id_producto_sucursal` PRIMARY KEY(`id_producto_sucursal`)
);
--> statement-breakpoint
CREATE TABLE `productos` (
	`id_producto` int AUTO_INCREMENT NOT NULL,
	`id_categoria` int NOT NULL,
	`nombre` varchar(100) NOT NULL,
	`descripcion` text,
	`gramaje` varchar(50),
	`precio` decimal(10,2) NOT NULL,
	`vigencia_hasta` date,
	`create_date` timestamp NOT NULL DEFAULT (now()),
	`create_user_id` int NOT NULL,
	`update_date` timestamp NOT NULL DEFAULT (now()),
	`update_user_id` int NOT NULL,
	`row_id` bigint,
	CONSTRAINT `productos_id_producto` PRIMARY KEY(`id_producto`)
);
--> statement-breakpoint
CREATE TABLE `promocion_sucursal` (
	`id_promocion_sucursal` int AUTO_INCREMENT NOT NULL,
	`id_promocion` int NOT NULL,
	`id_sucursal` int NOT NULL,
	`create_date` timestamp NOT NULL DEFAULT (now()),
	`create_user_id` int NOT NULL,
	`update_date` timestamp NOT NULL DEFAULT (now()),
	`update_user_id` int NOT NULL,
	`row_id` bigint,
	CONSTRAINT `promocion_sucursal_id_promocion_sucursal` PRIMARY KEY(`id_promocion_sucursal`)
);
--> statement-breakpoint
CREATE TABLE `promociones` (
	`id_promocion` int AUTO_INCREMENT NOT NULL,
	`nombre` varchar(200) NOT NULL,
	`descripcion` text,
	`tipo_descuento` varchar(50) NOT NULL,
	`valor_descuento` decimal(10,2) NOT NULL,
	`vigencia_inicio` timestamp,
	`vigencia_fin` timestamp,
	`create_date` timestamp NOT NULL DEFAULT (now()),
	`create_user_id` int NOT NULL,
	`update_date` timestamp NOT NULL DEFAULT (now()),
	`update_user_id` int NOT NULL,
	`row_id` bigint,
	CONSTRAINT `promociones_id_promocion` PRIMARY KEY(`id_promocion`)
);
--> statement-breakpoint
CREATE TABLE `promociones_detalles` (
	`id_promocion_detalle` int AUTO_INCREMENT NOT NULL,
	`id_promocion` int NOT NULL,
	`id_producto` int,
	`id_combo` int,
	`cantidad` int NOT NULL DEFAULT 1,
	`create_date` timestamp NOT NULL DEFAULT (now()),
	`create_user_id` int NOT NULL,
	`update_date` timestamp NOT NULL DEFAULT (now()),
	`update_user_id` int NOT NULL,
	`row_id` bigint,
	CONSTRAINT `promociones_detalles_id_promocion_detalle` PRIMARY KEY(`id_promocion_detalle`)
);
--> statement-breakpoint
CREATE TABLE `promociones_multimedia` (
	`id_promocion_multimedia` bigint AUTO_INCREMENT NOT NULL,
	`id_promocion` int NOT NULL,
	`nombre` varchar(150) NOT NULL,
	`descripcion` text,
	`tipo_archivo` varchar(20) NOT NULL,
	`url_recurso` text NOT NULL,
	`alt_text` varchar(255),
	`es_principal` boolean DEFAULT false,
	`create_date` timestamp NOT NULL DEFAULT (now()),
	`create_user_id` int NOT NULL,
	`update_date` timestamp NOT NULL DEFAULT (now()),
	`update_user_id` int NOT NULL,
	`row_id` bigint,
	CONSTRAINT `promociones_multimedia_id_promocion_multimedia` PRIMARY KEY(`id_promocion_multimedia`)
);
--> statement-breakpoint
CREATE TABLE `sucursal_multimedia` (
	`id_sucursal_multimedia` bigint AUTO_INCREMENT NOT NULL,
	`id_sucursal` int NOT NULL,
	`nombre` varchar(150) NOT NULL,
	`descripcion` text,
	`tipo_archivo` varchar(20) NOT NULL,
	`url_recurso` text NOT NULL,
	`alt_text` varchar(255),
	`es_principal` boolean DEFAULT false,
	`create_date` timestamp NOT NULL DEFAULT (now()),
	`create_user_id` int NOT NULL,
	`update_date` timestamp NOT NULL DEFAULT (now()),
	`update_user_id` int NOT NULL,
	`row_id` bigint,
	CONSTRAINT `sucursal_multimedia_id_sucursal_multimedia` PRIMARY KEY(`id_sucursal_multimedia`)
);
--> statement-breakpoint
CREATE TABLE `sucursal` (
	`id_sucursal` int AUTO_INCREMENT NOT NULL,
	`id_empresa` int NOT NULL,
	`nombre` varchar(100) NOT NULL,
	`whatsapp` varchar(15) NOT NULL,
	`calle` varchar(150) NOT NULL,
	`colonia` varchar(100) NOT NULL,
	`codigo_postal` varchar(10) NOT NULL,
	`url_maps` text,
	`esta_activa` boolean NOT NULL DEFAULT true,
	`create_date` timestamp NOT NULL DEFAULT (now()),
	`create_user_id` int NOT NULL,
	`update_date` timestamp NOT NULL DEFAULT (now()),
	`update_user_id` int NOT NULL,
	`row_id` bigint,
	CONSTRAINT `sucursal_id_sucursal` PRIMARY KEY(`id_sucursal`)
);
--> statement-breakpoint
CREATE TABLE `topping_sucursal` (
	`id_topping_sucursal` int AUTO_INCREMENT NOT NULL,
	`id_topping` int NOT NULL,
	`id_sucursal` int NOT NULL,
	`disponible` boolean NOT NULL DEFAULT true,
	`create_date` timestamp NOT NULL DEFAULT (now()),
	`create_user_id` int NOT NULL,
	`update_date` timestamp NOT NULL DEFAULT (now()),
	`update_user_id` int NOT NULL,
	`row_id` bigint,
	CONSTRAINT `topping_sucursal_id_topping_sucursal` PRIMARY KEY(`id_topping_sucursal`)
);
--> statement-breakpoint
CREATE TABLE `toppings` (
	`id_topping` int AUTO_INCREMENT NOT NULL,
	`id_grupo` int NOT NULL,
	`nombre` varchar(100) NOT NULL,
	`descripcion` varchar(255),
	`precio_extra` decimal(10,2) NOT NULL DEFAULT '0',
	`vigencia_hasta` date,
	`create_date` timestamp NOT NULL DEFAULT (now()),
	`create_user_id` int NOT NULL,
	`update_date` timestamp NOT NULL DEFAULT (now()),
	`update_user_id` int NOT NULL,
	`row_id` bigint,
	CONSTRAINT `toppings_id_topping` PRIMARY KEY(`id_topping`)
);
--> statement-breakpoint
CREATE TABLE `usuarios` (
	`id_usuario` bigint AUTO_INCREMENT NOT NULL,
	`nombre` varchar(100) NOT NULL,
	`correo` varchar(255) NOT NULL,
	`passwordHash` varchar(255) NOT NULL,
	`rol` varchar(30) NOT NULL,
	`esta_activo` boolean DEFAULT true,
	`create_date` timestamp NOT NULL DEFAULT (now()),
	`create_user_id` bigint,
	`update_date` timestamp NOT NULL DEFAULT (now()),
	`update_user_id` int,
	`row_id` bigint,
	CONSTRAINT `usuarios_id_usuario` PRIMARY KEY(`id_usuario`),
	CONSTRAINT `usuarios_correo_unique` UNIQUE(`correo`)
);
--> statement-breakpoint
ALTER TABLE `categorias` ADD CONSTRAINT `categorias_create_user_id_usuarios_id_usuario_fk` FOREIGN KEY (`create_user_id`) REFERENCES `usuarios`(`id_usuario`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `categorias` ADD CONSTRAINT `categorias_update_user_id_usuarios_id_usuario_fk` FOREIGN KEY (`update_user_id`) REFERENCES `usuarios`(`id_usuario`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `clientes` ADD CONSTRAINT `clientes_create_user_id_usuarios_id_usuario_fk` FOREIGN KEY (`create_user_id`) REFERENCES `usuarios`(`id_usuario`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `clientes` ADD CONSTRAINT `clientes_update_user_id_usuarios_id_usuario_fk` FOREIGN KEY (`update_user_id`) REFERENCES `usuarios`(`id_usuario`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `combo_detalles` ADD CONSTRAINT `combo_detalles_id_combo_combos_id_combo_fk` FOREIGN KEY (`id_combo`) REFERENCES `combos`(`id_combo`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `combo_detalles` ADD CONSTRAINT `combo_detalles_id_producto_productos_id_producto_fk` FOREIGN KEY (`id_producto`) REFERENCES `productos`(`id_producto`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `combo_detalles` ADD CONSTRAINT `combo_detalles_create_user_id_usuarios_id_usuario_fk` FOREIGN KEY (`create_user_id`) REFERENCES `usuarios`(`id_usuario`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `combo_detalles` ADD CONSTRAINT `combo_detalles_update_user_id_usuarios_id_usuario_fk` FOREIGN KEY (`update_user_id`) REFERENCES `usuarios`(`id_usuario`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `combo_multimedia` ADD CONSTRAINT `combo_multimedia_id_combo_combos_id_combo_fk` FOREIGN KEY (`id_combo`) REFERENCES `combos`(`id_combo`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `combo_multimedia` ADD CONSTRAINT `combo_multimedia_create_user_id_usuarios_id_usuario_fk` FOREIGN KEY (`create_user_id`) REFERENCES `usuarios`(`id_usuario`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `combo_multimedia` ADD CONSTRAINT `combo_multimedia_update_user_id_usuarios_id_usuario_fk` FOREIGN KEY (`update_user_id`) REFERENCES `usuarios`(`id_usuario`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `combos` ADD CONSTRAINT `combos_create_user_id_usuarios_id_usuario_fk` FOREIGN KEY (`create_user_id`) REFERENCES `usuarios`(`id_usuario`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `combos` ADD CONSTRAINT `combos_update_user_id_usuarios_id_usuario_fk` FOREIGN KEY (`update_user_id`) REFERENCES `usuarios`(`id_usuario`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `combo_sucursal` ADD CONSTRAINT `combo_sucursal_id_combo_combos_id_combo_fk` FOREIGN KEY (`id_combo`) REFERENCES `combos`(`id_combo`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `combo_sucursal` ADD CONSTRAINT `combo_sucursal_id_sucursal_sucursal_id_sucursal_fk` FOREIGN KEY (`id_sucursal`) REFERENCES `sucursal`(`id_sucursal`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `combo_sucursal` ADD CONSTRAINT `combo_sucursal_create_user_id_usuarios_id_usuario_fk` FOREIGN KEY (`create_user_id`) REFERENCES `usuarios`(`id_usuario`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `combo_sucursal` ADD CONSTRAINT `combo_sucursal_update_user_id_usuarios_id_usuario_fk` FOREIGN KEY (`update_user_id`) REFERENCES `usuarios`(`id_usuario`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `detalle_ordenes` ADD CONSTRAINT `detalle_ordenes_id_orden_ordenes_id_orden_fk` FOREIGN KEY (`id_orden`) REFERENCES `ordenes`(`id_orden`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `detalle_ordenes` ADD CONSTRAINT `detalle_ordenes_id_producto_productos_id_producto_fk` FOREIGN KEY (`id_producto`) REFERENCES `productos`(`id_producto`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `detalle_ordenes` ADD CONSTRAINT `detalle_ordenes_id_combo_combos_id_combo_fk` FOREIGN KEY (`id_combo`) REFERENCES `combos`(`id_combo`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `detalle_ordenes` ADD CONSTRAINT `detalle_ordenes_id_topping_toppings_id_topping_fk` FOREIGN KEY (`id_topping`) REFERENCES `toppings`(`id_topping`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `detalle_ordenes` ADD CONSTRAINT `detalle_ordenes_create_user_id_usuarios_id_usuario_fk` FOREIGN KEY (`create_user_id`) REFERENCES `usuarios`(`id_usuario`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `detalle_ordenes` ADD CONSTRAINT `detalle_ordenes_update_user_id_usuarios_id_usuario_fk` FOREIGN KEY (`update_user_id`) REFERENCES `usuarios`(`id_usuario`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `direcciones_clientes` ADD CONSTRAINT `direcciones_clientes_id_cliente_clientes_id_cliente_fk` FOREIGN KEY (`id_cliente`) REFERENCES `clientes`(`id_cliente`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `direcciones_clientes` ADD CONSTRAINT `direcciones_clientes_create_user_id_usuarios_id_usuario_fk` FOREIGN KEY (`create_user_id`) REFERENCES `usuarios`(`id_usuario`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `direcciones_clientes` ADD CONSTRAINT `direcciones_clientes_update_user_id_usuarios_id_usuario_fk` FOREIGN KEY (`update_user_id`) REFERENCES `usuarios`(`id_usuario`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `empresas` ADD CONSTRAINT `empresas_create_user_id_usuarios_id_usuario_fk` FOREIGN KEY (`create_user_id`) REFERENCES `usuarios`(`id_usuario`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `empresas` ADD CONSTRAINT `empresas_update_user_id_usuarios_id_usuario_fk` FOREIGN KEY (`update_user_id`) REFERENCES `usuarios`(`id_usuario`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `grupos_toppings` ADD CONSTRAINT `grupos_toppings_create_user_id_usuarios_id_usuario_fk` FOREIGN KEY (`create_user_id`) REFERENCES `usuarios`(`id_usuario`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `grupos_toppings` ADD CONSTRAINT `grupos_toppings_update_user_id_usuarios_id_usuario_fk` FOREIGN KEY (`update_user_id`) REFERENCES `usuarios`(`id_usuario`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `mesas` ADD CONSTRAINT `mesas_id_sucursal_sucursal_id_sucursal_fk` FOREIGN KEY (`id_sucursal`) REFERENCES `sucursal`(`id_sucursal`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `mesas` ADD CONSTRAINT `mesas_create_user_id_usuarios_id_usuario_fk` FOREIGN KEY (`create_user_id`) REFERENCES `usuarios`(`id_usuario`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `mesas` ADD CONSTRAINT `mesas_update_user_id_usuarios_id_usuario_fk` FOREIGN KEY (`update_user_id`) REFERENCES `usuarios`(`id_usuario`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `ordenes` ADD CONSTRAINT `ordenes_id_sucursal_sucursal_id_sucursal_fk` FOREIGN KEY (`id_sucursal`) REFERENCES `sucursal`(`id_sucursal`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `ordenes` ADD CONSTRAINT `ordenes_id_cliente_clientes_id_cliente_fk` FOREIGN KEY (`id_cliente`) REFERENCES `clientes`(`id_cliente`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `ordenes` ADD CONSTRAINT `ordenes_id_direccion_direcciones_clientes_id_direccion_fk` FOREIGN KEY (`id_direccion`) REFERENCES `direcciones_clientes`(`id_direccion`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `ordenes` ADD CONSTRAINT `ordenes_id_mesa_mesas_id_mesa_fk` FOREIGN KEY (`id_mesa`) REFERENCES `mesas`(`id_mesa`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `ordenes` ADD CONSTRAINT `ordenes_id_repartidor_usuarios_id_usuario_fk` FOREIGN KEY (`id_repartidor`) REFERENCES `usuarios`(`id_usuario`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `ordenes` ADD CONSTRAINT `ordenes_id_promocion_promociones_id_promocion_fk` FOREIGN KEY (`id_promocion`) REFERENCES `promociones`(`id_promocion`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `ordenes` ADD CONSTRAINT `ordenes_create_user_id_usuarios_id_usuario_fk` FOREIGN KEY (`create_user_id`) REFERENCES `usuarios`(`id_usuario`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `ordenes` ADD CONSTRAINT `ordenes_update_user_id_usuarios_id_usuario_fk` FOREIGN KEY (`update_user_id`) REFERENCES `usuarios`(`id_usuario`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `producto_grupos_toppings` ADD CONSTRAINT `producto_grupos_toppings_id_producto_productos_id_producto_fk` FOREIGN KEY (`id_producto`) REFERENCES `productos`(`id_producto`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `producto_grupos_toppings` ADD CONSTRAINT `producto_grupos_toppings_id_grupo_grupos_toppings_id_grupo_fk` FOREIGN KEY (`id_grupo`) REFERENCES `grupos_toppings`(`id_grupo`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `producto_grupos_toppings` ADD CONSTRAINT `producto_grupos_toppings_create_user_id_usuarios_id_usuario_fk` FOREIGN KEY (`create_user_id`) REFERENCES `usuarios`(`id_usuario`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `producto_grupos_toppings` ADD CONSTRAINT `producto_grupos_toppings_update_user_id_usuarios_id_usuario_fk` FOREIGN KEY (`update_user_id`) REFERENCES `usuarios`(`id_usuario`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `producto_multimedia` ADD CONSTRAINT `producto_multimedia_id_producto_productos_id_producto_fk` FOREIGN KEY (`id_producto`) REFERENCES `productos`(`id_producto`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `producto_multimedia` ADD CONSTRAINT `producto_multimedia_create_user_id_usuarios_id_usuario_fk` FOREIGN KEY (`create_user_id`) REFERENCES `usuarios`(`id_usuario`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `producto_multimedia` ADD CONSTRAINT `producto_multimedia_update_user_id_usuarios_id_usuario_fk` FOREIGN KEY (`update_user_id`) REFERENCES `usuarios`(`id_usuario`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `producto_sucursal` ADD CONSTRAINT `producto_sucursal_id_producto_productos_id_producto_fk` FOREIGN KEY (`id_producto`) REFERENCES `productos`(`id_producto`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `producto_sucursal` ADD CONSTRAINT `producto_sucursal_id_sucursal_sucursal_id_sucursal_fk` FOREIGN KEY (`id_sucursal`) REFERENCES `sucursal`(`id_sucursal`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `producto_sucursal` ADD CONSTRAINT `producto_sucursal_create_user_id_usuarios_id_usuario_fk` FOREIGN KEY (`create_user_id`) REFERENCES `usuarios`(`id_usuario`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `producto_sucursal` ADD CONSTRAINT `producto_sucursal_update_user_id_usuarios_id_usuario_fk` FOREIGN KEY (`update_user_id`) REFERENCES `usuarios`(`id_usuario`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `productos` ADD CONSTRAINT `productos_id_categoria_categorias_id_categoria_fk` FOREIGN KEY (`id_categoria`) REFERENCES `categorias`(`id_categoria`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `productos` ADD CONSTRAINT `productos_create_user_id_usuarios_id_usuario_fk` FOREIGN KEY (`create_user_id`) REFERENCES `usuarios`(`id_usuario`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `productos` ADD CONSTRAINT `productos_update_user_id_usuarios_id_usuario_fk` FOREIGN KEY (`update_user_id`) REFERENCES `usuarios`(`id_usuario`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `promocion_sucursal` ADD CONSTRAINT `promocion_sucursal_id_promocion_promociones_id_promocion_fk` FOREIGN KEY (`id_promocion`) REFERENCES `promociones`(`id_promocion`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `promocion_sucursal` ADD CONSTRAINT `promocion_sucursal_id_sucursal_sucursal_id_sucursal_fk` FOREIGN KEY (`id_sucursal`) REFERENCES `sucursal`(`id_sucursal`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `promocion_sucursal` ADD CONSTRAINT `promocion_sucursal_create_user_id_usuarios_id_usuario_fk` FOREIGN KEY (`create_user_id`) REFERENCES `usuarios`(`id_usuario`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `promocion_sucursal` ADD CONSTRAINT `promocion_sucursal_update_user_id_usuarios_id_usuario_fk` FOREIGN KEY (`update_user_id`) REFERENCES `usuarios`(`id_usuario`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `promociones` ADD CONSTRAINT `promociones_create_user_id_usuarios_id_usuario_fk` FOREIGN KEY (`create_user_id`) REFERENCES `usuarios`(`id_usuario`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `promociones` ADD CONSTRAINT `promociones_update_user_id_usuarios_id_usuario_fk` FOREIGN KEY (`update_user_id`) REFERENCES `usuarios`(`id_usuario`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `promociones_detalles` ADD CONSTRAINT `promociones_detalles_id_promocion_promociones_id_promocion_fk` FOREIGN KEY (`id_promocion`) REFERENCES `promociones`(`id_promocion`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `promociones_detalles` ADD CONSTRAINT `promociones_detalles_id_producto_productos_id_producto_fk` FOREIGN KEY (`id_producto`) REFERENCES `productos`(`id_producto`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `promociones_detalles` ADD CONSTRAINT `promociones_detalles_id_combo_combos_id_combo_fk` FOREIGN KEY (`id_combo`) REFERENCES `combos`(`id_combo`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `promociones_detalles` ADD CONSTRAINT `promociones_detalles_create_user_id_usuarios_id_usuario_fk` FOREIGN KEY (`create_user_id`) REFERENCES `usuarios`(`id_usuario`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `promociones_detalles` ADD CONSTRAINT `promociones_detalles_update_user_id_usuarios_id_usuario_fk` FOREIGN KEY (`update_user_id`) REFERENCES `usuarios`(`id_usuario`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `promociones_multimedia` ADD CONSTRAINT `promociones_multimedia_id_promocion_promociones_id_promocion_fk` FOREIGN KEY (`id_promocion`) REFERENCES `promociones`(`id_promocion`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `promociones_multimedia` ADD CONSTRAINT `promociones_multimedia_create_user_id_usuarios_id_usuario_fk` FOREIGN KEY (`create_user_id`) REFERENCES `usuarios`(`id_usuario`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `promociones_multimedia` ADD CONSTRAINT `promociones_multimedia_update_user_id_usuarios_id_usuario_fk` FOREIGN KEY (`update_user_id`) REFERENCES `usuarios`(`id_usuario`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `sucursal_multimedia` ADD CONSTRAINT `sucursal_multimedia_id_sucursal_sucursal_id_sucursal_fk` FOREIGN KEY (`id_sucursal`) REFERENCES `sucursal`(`id_sucursal`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `sucursal_multimedia` ADD CONSTRAINT `sucursal_multimedia_create_user_id_usuarios_id_usuario_fk` FOREIGN KEY (`create_user_id`) REFERENCES `usuarios`(`id_usuario`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `sucursal_multimedia` ADD CONSTRAINT `sucursal_multimedia_update_user_id_usuarios_id_usuario_fk` FOREIGN KEY (`update_user_id`) REFERENCES `usuarios`(`id_usuario`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `sucursal` ADD CONSTRAINT `sucursal_id_empresa_empresas_id_empresa_fk` FOREIGN KEY (`id_empresa`) REFERENCES `empresas`(`id_empresa`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `sucursal` ADD CONSTRAINT `sucursal_create_user_id_usuarios_id_usuario_fk` FOREIGN KEY (`create_user_id`) REFERENCES `usuarios`(`id_usuario`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `sucursal` ADD CONSTRAINT `sucursal_update_user_id_usuarios_id_usuario_fk` FOREIGN KEY (`update_user_id`) REFERENCES `usuarios`(`id_usuario`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `topping_sucursal` ADD CONSTRAINT `topping_sucursal_id_topping_toppings_id_topping_fk` FOREIGN KEY (`id_topping`) REFERENCES `toppings`(`id_topping`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `topping_sucursal` ADD CONSTRAINT `topping_sucursal_id_sucursal_sucursal_id_sucursal_fk` FOREIGN KEY (`id_sucursal`) REFERENCES `sucursal`(`id_sucursal`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `topping_sucursal` ADD CONSTRAINT `topping_sucursal_create_user_id_usuarios_id_usuario_fk` FOREIGN KEY (`create_user_id`) REFERENCES `usuarios`(`id_usuario`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `topping_sucursal` ADD CONSTRAINT `topping_sucursal_update_user_id_usuarios_id_usuario_fk` FOREIGN KEY (`update_user_id`) REFERENCES `usuarios`(`id_usuario`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `toppings` ADD CONSTRAINT `toppings_id_grupo_grupos_toppings_id_grupo_fk` FOREIGN KEY (`id_grupo`) REFERENCES `grupos_toppings`(`id_grupo`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `toppings` ADD CONSTRAINT `toppings_create_user_id_usuarios_id_usuario_fk` FOREIGN KEY (`create_user_id`) REFERENCES `usuarios`(`id_usuario`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `toppings` ADD CONSTRAINT `toppings_update_user_id_usuarios_id_usuario_fk` FOREIGN KEY (`update_user_id`) REFERENCES `usuarios`(`id_usuario`) ON DELETE no action ON UPDATE no action;