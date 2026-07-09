import { pgTable, foreignKey, unique, serial, varchar, boolean, timestamp, integer, bigserial, bigint, text, check, numeric, date, primaryKey } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"



export const usuarios = pgTable("usuarios", {
	idUsuario: serial("id_usuario").primaryKey().notNull(),
	nombre: varchar({ length: 100 }).notNull(),
	corrreo: varchar({ length: 255 }).notNull(),
	passwordHash: varchar({ length: 255 }).notNull(),
	rol: varchar({ length: 30 }).notNull(),
	estaActivo: boolean("esta_activo").default(true),
	createDate: timestamp("create_date", { mode: 'string' }).defaultNow().notNull(),
	createUserId: integer("create_user_id"),
	updateDate: timestamp("update_date", { mode: 'string' }).defaultNow().notNull(),
	updateUserId: integer("update_user_id"),
	rowId: bigserial("row_id", { mode: "bigint" }).notNull(),
}, (table) => [
	foreignKey({
			columns: [table.updateUserId],
			foreignColumns: [table.idUsuario],
			name: "update_user_id_fk"
		}),
	foreignKey({
			columns: [table.createUserId],
			foreignColumns: [table.idUsuario],
			name: "usuarios_create_user_id_fk"
		}),
	unique("usuarios_corrreo_unique").on(table.corrreo),
]);

export const productoMultimedia = pgTable("producto_multimedia", {
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	idProductoMultimedia: bigint("id_producto_multimedia", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity({ name: "producto_multimedia_id_producto_multimedia_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 9223372036854775807, cache: 1 }),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	idProducto: bigint("id_producto", { mode: "number" }).notNull(),
	nombre: varchar({ length: 150 }).notNull(),
	descripcion: text(),
	tipoArchivo: varchar("tipo_archivo", { length: 20 }).notNull(),
	urlRecurso: text("url_recurso").notNull(),
	altText: varchar("alt_text", { length: 255 }),
	esPrincipal: boolean("es_principal").default(false),
	createDate: timestamp("create_date", { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	createUserId: bigint("create_user_id", { mode: "number" }).notNull(),
	updateDate: timestamp("update_date", { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	updateUserId: bigint("update_user_id", { mode: "number" }).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	rowId: bigint("row_id", { mode: "number" }).generatedAlwaysAsIdentity({ name: "producto_multimedia_row_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 9223372036854775807, cache: 1 }),
}, (table) => [
	foreignKey({
			columns: [table.createUserId],
			foreignColumns: [usuarios.idUsuario],
			name: "producto_multimedia_create_user_id_fkey"
		}),
	foreignKey({
			columns: [table.createUserId],
			foreignColumns: [usuarios.idUsuario],
			name: "producto_multimedia_create_user_id_usuarios_id_usuario_fk"
		}),
	foreignKey({
			columns: [table.idProducto],
			foreignColumns: [productos.idProducto],
			name: "producto_multimedia_id_producto_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.idProducto],
			foreignColumns: [productos.idProducto],
			name: "producto_multimedia_id_producto_productos_id_producto_fk"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.updateUserId],
			foreignColumns: [usuarios.idUsuario],
			name: "producto_multimedia_update_user_id_fkey"
		}),
	foreignKey({
			columns: [table.updateUserId],
			foreignColumns: [usuarios.idUsuario],
			name: "producto_multimedia_update_user_id_usuarios_id_usuario_fk"
		}),
]);

export const gruposToppings = pgTable("grupos_toppings", {
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	idGrupo: bigint("id_grupo", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity({ name: "grupos_toppings_id_grupo_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 9223372036854775807, cache: 1 }),
	nombre: varchar({ length: 100 }).notNull(),
	descripcion: varchar({ length: 255 }),
	maxSeleccionados: integer("max_seleccionados").default(0).notNull(),
	createDate: timestamp("create_date", { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	createUserId: bigint("create_user_id", { mode: "number" }).notNull(),
	updateDate: timestamp("update_date", { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	updateUserId: bigint("update_user_id", { mode: "number" }).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	rowId: bigint("row_id", { mode: "number" }).generatedAlwaysAsIdentity({ name: "grupos_toppings_row_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 9223372036854775807, cache: 1 }),
}, (table) => [
	foreignKey({
			columns: [table.createUserId],
			foreignColumns: [usuarios.idUsuario],
			name: "grupos_toppings_create_user_id_fkey"
		}),
	foreignKey({
			columns: [table.createUserId],
			foreignColumns: [usuarios.idUsuario],
			name: "grupos_toppings_create_user_id_usuarios_id_usuario_fk"
		}),
	foreignKey({
			columns: [table.updateUserId],
			foreignColumns: [usuarios.idUsuario],
			name: "grupos_toppings_update_user_id_fkey"
		}),
	foreignKey({
			columns: [table.updateUserId],
			foreignColumns: [usuarios.idUsuario],
			name: "grupos_toppings_update_user_id_usuarios_id_usuario_fk"
		}),
	check("grupos_toppings_min_seleccionados_check", sql`max_seleccionados >= 0`),
]);

export const toppings = pgTable("toppings", {
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	idTopping: bigint("id_topping", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity({ name: "toppings_id_topping_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 9223372036854775807, cache: 1 }),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	idGrupo: bigint("id_grupo", { mode: "number" }).notNull(),
	nombre: varchar({ length: 100 }).notNull(),
	descripcion: varchar({ length: 255 }),
	precioExtra: numeric("precio_extra", { precision: 10, scale:  2 }).default('0').notNull(),
	vigenciaHasta: date("vigencia_hasta"),
	createDate: timestamp("create_date", { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	createUserId: bigint("create_user_id", { mode: "number" }).notNull(),
	updateDate: timestamp("update_date", { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	updateUserId: bigint("update_user_id", { mode: "number" }).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	rowId: bigint("row_id", { mode: "number" }).generatedAlwaysAsIdentity({ name: "toppings_row_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 9223372036854775807, cache: 1 }),
}, (table) => [
	foreignKey({
			columns: [table.createUserId],
			foreignColumns: [usuarios.idUsuario],
			name: "toppings_create_user_id_fkey"
		}),
	foreignKey({
			columns: [table.createUserId],
			foreignColumns: [usuarios.idUsuario],
			name: "toppings_create_user_id_usuarios_id_usuario_fk"
		}),
	foreignKey({
			columns: [table.idGrupo],
			foreignColumns: [gruposToppings.idGrupo],
			name: "toppings_id_grupo_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.idGrupo],
			foreignColumns: [gruposToppings.idGrupo],
			name: "toppings_id_grupo_grupos_toppings_id_grupo_fk"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.updateUserId],
			foreignColumns: [usuarios.idUsuario],
			name: "toppings_update_user_id_fkey"
		}),
	foreignKey({
			columns: [table.updateUserId],
			foreignColumns: [usuarios.idUsuario],
			name: "toppings_update_user_id_usuarios_id_usuario_fk"
		}),
	check("toppings_precio_extra_check", sql`precio_extra >= (0)::numeric`),
]);

export const direccionesClientes = pgTable("direcciones_clientes", {
	idDireccion: serial("id_direccion").primaryKey().notNull(),
	idCliente: integer("id_cliente").notNull(),
	aliasDireccion: varchar("alias_direccion", { length: 50 }),
	calle: varchar({ length: 150 }).notNull(),
	numeroExterior: varchar("numero_exterior", { length: 20 }).notNull(),
	numeroInterior: varchar("numero_interior", { length: 20 }),
	colonia: varchar({ length: 100 }).notNull(),
	codigoPostal: varchar("codigo_postal", { length: 10 }).notNull(),
	referencias: text(),
	urlMaps: text("url_maps"),
	esPrincipal: boolean("es_principal").default(false).notNull(),
	createDate: timestamp("create_date", { mode: 'string' }).defaultNow().notNull(),
	createUserId: integer("create_user_id").notNull(),
	updateDate: timestamp("update_date", { mode: 'string' }).defaultNow().notNull(),
	updateUserId: integer("update_user_id").notNull(),
	rowId: bigserial("row_id", { mode: "bigint" }).notNull(),
}, (table) => [
	foreignKey({
			columns: [table.createUserId],
			foreignColumns: [usuarios.idUsuario],
			name: "direcciones_clientes_create_user_id_usuarios_id_usuario_fk"
		}),
	foreignKey({
			columns: [table.updateUserId],
			foreignColumns: [usuarios.idUsuario],
			name: "direcciones_clientes_update_user_id_usuarios_id_usuario_fk"
		}),
]);

export const empresas = pgTable("empresas", {
	idEmpresa: serial("id_empresa").primaryKey().notNull(),
	nombreComercial: varchar("nombre_comercial", { length: 150 }).notNull(),
	razonSocial: varchar("razon_social", { length: 150 }),
	rfc: varchar({ length: 13 }),
	whatsapp: varchar({ length: 20 }).notNull(),
	domicilioFiscal: text("domicilio_fiscal"),
	createDate: timestamp("create_date", { mode: 'string' }).defaultNow().notNull(),
	createUserId: integer("create_user_id").notNull(),
	updateDate: timestamp("update_date", { mode: 'string' }).defaultNow().notNull(),
	updateUserId: integer("update_user_id").notNull(),
	rowId: bigserial("row_id", { mode: "bigint" }).notNull(),
}, (table) => [
	foreignKey({
			columns: [table.createUserId],
			foreignColumns: [usuarios.idUsuario],
			name: "empresas_create_user_id_usuarios_id_usuario_fk"
		}),
	foreignKey({
			columns: [table.updateUserId],
			foreignColumns: [usuarios.idUsuario],
			name: "empresas_update_user_id_usuarios_id_usuario_fk"
		}),
]);

export const sucursal = pgTable("sucursal", {
	idSucursal: serial("id_sucursal").primaryKey().notNull(),
	idEmpresa: integer("id_empresa").notNull(),
	nombre: varchar({ length: 100 }).notNull(),
	whatsapp: varchar({ length: 15 }).notNull(),
	calle: varchar({ length: 150 }).notNull(),
	colonia: varchar({ length: 100 }).notNull(),
	codigoPostal: varchar("codigo_postal", { length: 10 }).notNull(),
	urlMaps: text("url_maps"),
	estaActiva: boolean("esta_activa").default(true).notNull(),
	createDate: timestamp("create_date", { mode: 'string' }).defaultNow().notNull(),
	createUserId: integer("create_user_id").notNull(),
	updateDate: timestamp("update_date", { mode: 'string' }).defaultNow().notNull(),
	updateUserId: integer("update_user_id").notNull(),
	rowId: bigserial("row_id", { mode: "bigint" }).notNull(),
}, (table) => [
	foreignKey({
			columns: [table.createUserId],
			foreignColumns: [usuarios.idUsuario],
			name: "sucursal_create_user_id_usuarios_id_usuario_fk"
		}),
	foreignKey({
			columns: [table.idEmpresa],
			foreignColumns: [empresas.idEmpresa],
			name: "sucursal_id_empresa_empresas_id_empresa_fk"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.updateUserId],
			foreignColumns: [usuarios.idUsuario],
			name: "sucursal_update_user_id_usuarios_id_usuario_fk"
		}),
]);

export const categorias = pgTable("categorias", {
	idCategoria: bigserial("id_categoria", { mode: "bigint" }).primaryKey().notNull(),
	nombre: varchar({ length: 100 }).notNull(),
	descripcion: varchar({ length: 255 }),
	tipoCategoria: varchar("tipo_categoria", { length: 10 }).default('comida').notNull(),
	createDate: timestamp("create_date", { mode: 'string' }).defaultNow().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	createUserId: bigint("create_user_id", { mode: "number" }).notNull(),
	updateDate: timestamp("update_date", { mode: 'string' }).defaultNow().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	updateUserId: bigint("update_user_id", { mode: "number" }).notNull(),
	rowId: bigserial("row_id", { mode: "bigint" }).notNull(),
}, (table) => [
	foreignKey({
			columns: [table.createUserId],
			foreignColumns: [usuarios.idUsuario],
			name: "categorias_create_user_id_fk"
		}),
	foreignKey({
			columns: [table.updateUserId],
			foreignColumns: [usuarios.idUsuario],
			name: "categorias_update_user_id_fk"
		}),
	unique("categorias_nombre_unique").on(table.nombre),
]);

export const productos = pgTable("productos", {
	idProducto: bigserial("id_producto", { mode: "bigint" }).primaryKey().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	idCategoria: bigint("id_categoria", { mode: "number" }).notNull(),
	nombre: varchar({ length: 100 }).notNull(),
	descripcion: text(),
	gramaje: varchar({ length: 50 }),
	precio: numeric({ precision: 10, scale:  2 }).notNull(),
	vigenciaHasta: date("vigencia_hasta"),
	createDate: timestamp("create_date", { mode: 'string' }).defaultNow().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	createUserId: bigint("create_user_id", { mode: "number" }).notNull(),
	updateDate: timestamp("update_date", { mode: 'string' }).defaultNow().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	updateUserId: bigint("update_user_id", { mode: "number" }).notNull(),
	rowId: bigserial("row_id", { mode: "bigint" }).notNull(),
}, (table) => [
	foreignKey({
			columns: [table.createUserId],
			foreignColumns: [usuarios.idUsuario],
			name: "productos_create_user_id_fk"
		}),
	foreignKey({
			columns: [table.idCategoria],
			foreignColumns: [categorias.idCategoria],
			name: "productos_id_categoria_fk"
		}),
	foreignKey({
			columns: [table.updateUserId],
			foreignColumns: [usuarios.idUsuario],
			name: "productos_update_user_id_fk"
		}),
]);

export const clientes = pgTable("clientes", {
	idCliente: serial("id_cliente").primaryKey().notNull(),
	nombre: varchar({ length: 100 }).notNull(),
	apellidoPaterno: varchar("apellido_paterno", { length: 100 }).notNull(),
	apellidoMaterno: varchar("apellido_materno", { length: 100 }),
	telefono: varchar({ length: 20 }).notNull(),
	correo: varchar({ length: 255 }).notNull(),
	passwordHash: varchar("password_hash", { length: 255 }).notNull(),
	estaActivo: boolean("esta_activo").default(true).notNull(),
	createDate: timestamp("create_date", { mode: 'string' }).defaultNow().notNull(),
	createUserId: integer("create_user_id").notNull(),
	updateDate: timestamp("update_date", { mode: 'string' }).defaultNow().notNull(),
	updateUserId: integer("update_user_id").notNull(),
	rowId: bigserial("row_id", { mode: "bigint" }).notNull(),
}, (table) => [
	unique("clientes_correo_unique").on(table.correo),
]);

export const combos = pgTable("combos", {
	idCombo: serial("id_combo").primaryKey().notNull(),
	nombre: varchar({ length: 100 }).notNull(),
	descripcion: text(),
	precio: numeric({ precision: 10, scale:  2 }).notNull(),
	vigenciaHasta: date("vigencia_hasta"),
	createDate: timestamp("create_date", { mode: 'string' }).defaultNow().notNull(),
	createUserId: integer("create_user_id").notNull(),
	updateDate: timestamp("update_date", { mode: 'string' }).defaultNow().notNull(),
	updateUserId: integer("update_user_id").notNull(),
	rowId: bigserial("row_id", { mode: "bigint" }).notNull(),
}, (table) => [
	foreignKey({
			columns: [table.createUserId],
			foreignColumns: [usuarios.idUsuario],
			name: "combos_create_user_id_usuarios_id_usuario_fk"
		}),
	foreignKey({
			columns: [table.updateUserId],
			foreignColumns: [usuarios.idUsuario],
			name: "combos_update_user_id_usuarios_id_usuario_fk"
		}),
]);

export const comboDetalles = pgTable("combo_detalles", {
	idComboDetalle: serial("id_combo_detalle").primaryKey().notNull(),
	idCombo: integer("id_combo").notNull(),
	idProducto: integer("id_producto").notNull(),
	cantidad: integer().default(1).notNull(),
	createDate: timestamp("create_date", { mode: 'string' }).defaultNow().notNull(),
	createUserId: integer("create_user_id").notNull(),
	updateDate: timestamp("update_date", { mode: 'string' }).defaultNow().notNull(),
	updateUserId: integer("update_user_id").notNull(),
	rowId: bigserial("row_id", { mode: "bigint" }).notNull(),
}, (table) => [
	foreignKey({
			columns: [table.createUserId],
			foreignColumns: [usuarios.idUsuario],
			name: "combo_detalles_create_user_id_usuarios_id_usuario_fk"
		}),
	foreignKey({
			columns: [table.idCombo],
			foreignColumns: [combos.idCombo],
			name: "combo_detalles_id_combo_combos_id_combo_fk"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.idProducto],
			foreignColumns: [productos.idProducto],
			name: "combo_detalles_id_producto_productos_id_producto_fk"
		}),
	foreignKey({
			columns: [table.updateUserId],
			foreignColumns: [usuarios.idUsuario],
			name: "combo_detalles_update_user_id_usuarios_id_usuario_fk"
		}),
]);

export const comboMultimedia = pgTable("combo_multimedia", {
	idComboMultimedia: bigserial("id_combo_multimedia", { mode: "bigint" }).primaryKey().notNull(),
	idCombo: integer("id_combo").notNull(),
	nombre: varchar({ length: 150 }).notNull(),
	descripcion: text(),
	tipoArchivo: varchar("tipo_archivo", { length: 20 }).notNull(),
	urlRecurso: text("url_recurso").notNull(),
	altText: varchar("alt_text", { length: 255 }),
	esPrincipal: boolean("es_principal").default(false),
	createDate: timestamp("create_date", { mode: 'string' }).defaultNow().notNull(),
	createUserId: integer("create_user_id").notNull(),
	updateDate: timestamp("update_date", { mode: 'string' }).defaultNow().notNull(),
	updateUserId: integer("update_user_id").notNull(),
	rowId: bigserial("row_id", { mode: "bigint" }).notNull(),
}, (table) => [
	foreignKey({
			columns: [table.createUserId],
			foreignColumns: [usuarios.idUsuario],
			name: "combo_multimedia_create_user_id_usuarios_id_usuario_fk"
		}),
	foreignKey({
			columns: [table.idCombo],
			foreignColumns: [combos.idCombo],
			name: "combo_multimedia_id_combo_combos_id_combo_fk"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.updateUserId],
			foreignColumns: [usuarios.idUsuario],
			name: "combo_multimedia_update_user_id_usuarios_id_usuario_fk"
		}),
]);

export const ordenes = pgTable("ordenes", {
	idOrden: bigserial("id_orden", { mode: "bigint" }).primaryKey().notNull(),
	idSucursal: integer("id_sucursal").notNull(),
	idCliente: integer("id_cliente").notNull(),
	idDireccion: integer("id_direccion"),
	idMesa: integer("id_mesa"),
	idRepartidor: integer("id_repartidor"),
	idPromocion: integer("id_promocion"),
	subtotal: numeric({ precision: 10, scale:  2 }).notNull(),
	descuento: numeric({ precision: 10, scale:  2 }).default('0').notNull(),
	total: numeric({ precision: 10, scale:  2 }).notNull(),
	tipoEntrega: varchar("tipo_entrega", { length: 30 }).notNull(),
	estadoOrden: varchar("estado_orden", { length: 30 }).default('Recibida').notNull(),
	numeroComensales: integer("numero_comensales").default(1).notNull(),
	createDate: timestamp("create_date", { mode: 'string' }).defaultNow().notNull(),
	createUserId: integer("create_user_id").notNull(),
	updateDate: timestamp("update_date", { mode: 'string' }).defaultNow().notNull(),
	updateUserId: integer("update_user_id").notNull(),
	rowId: bigserial("row_id", { mode: "bigint" }).notNull(),
}, (table) => [
	foreignKey({
			columns: [table.createUserId],
			foreignColumns: [usuarios.idUsuario],
			name: "ordenes_create_user_id_usuarios_id_usuario_fk"
		}),
	foreignKey({
			columns: [table.idCliente],
			foreignColumns: [clientes.idCliente],
			name: "ordenes_id_cliente_clientes_id_cliente_fk"
		}),
	foreignKey({
			columns: [table.idDireccion],
			foreignColumns: [direccionesClientes.idDireccion],
			name: "ordenes_id_direccion_direcciones_clientes_id_direccion_fk"
		}),
	foreignKey({
			columns: [table.idRepartidor],
			foreignColumns: [usuarios.idUsuario],
			name: "ordenes_id_repartidor_usuarios_id_usuario_fk"
		}),
	foreignKey({
			columns: [table.idSucursal],
			foreignColumns: [sucursal.idSucursal],
			name: "ordenes_id_sucursal_sucursal_id_sucursal_fk"
		}),
	foreignKey({
			columns: [table.updateUserId],
			foreignColumns: [usuarios.idUsuario],
			name: "ordenes_update_user_id_usuarios_id_usuario_fk"
		}),
]);

export const detalleOrdenes = pgTable("detalle_ordenes", {
	idDetalle: bigserial("id_detalle", { mode: "bigint" }).primaryKey().notNull(),
	idOrden: integer("id_orden").notNull(),
	idProducto: integer("id_producto"),
	idCombo: integer("id_combo"),
	idTopping: integer("id_topping"),
	idDetallePadre: integer("id_detalle_padre"),
	cantidad: integer().notNull(),
	precioUnitario: numeric("precio_unitario", { precision: 10, scale:  2 }).notNull(),
	subtotal: numeric({ precision: 10, scale:  2 }).notNull(),
	createDate: timestamp("create_date", { mode: 'string' }).defaultNow().notNull(),
	createUserId: integer("create_user_id").notNull(),
	updateDate: timestamp("update_date", { mode: 'string' }).defaultNow().notNull(),
	updateUserId: integer("update_user_id").notNull(),
	rowId: bigserial("row_id", { mode: "bigint" }).notNull(),
}, (table) => [
	foreignKey({
			columns: [table.createUserId],
			foreignColumns: [usuarios.idUsuario],
			name: "detalle_ordenes_create_user_id_usuarios_id_usuario_fk"
		}),
	foreignKey({
			columns: [table.idCombo],
			foreignColumns: [combos.idCombo],
			name: "detalle_ordenes_id_combo_combos_id_combo_fk"
		}),
	foreignKey({
			columns: [table.idDetallePadre],
			foreignColumns: [table.idDetalle],
			name: "detalle_ordenes_id_detalle_padre_detalle_ordenes_id_detalle_fk"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.idOrden],
			foreignColumns: [ordenes.idOrden],
			name: "detalle_ordenes_id_orden_ordenes_id_orden_fk"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.idProducto],
			foreignColumns: [productos.idProducto],
			name: "detalle_ordenes_id_producto_productos_id_producto_fk"
		}),
	foreignKey({
			columns: [table.idTopping],
			foreignColumns: [toppings.idTopping],
			name: "detalle_ordenes_id_topping_toppings_id_topping_fk"
		}),
	foreignKey({
			columns: [table.updateUserId],
			foreignColumns: [usuarios.idUsuario],
			name: "detalle_ordenes_update_user_id_usuarios_id_usuario_fk"
		}),
]);

export const mesas = pgTable("mesas", {
	idMesa: serial("id_mesa").primaryKey().notNull(),
	codigo: varchar({ length: 20 }).notNull(),
	capacidad: integer().default(1).notNull(),
	estado: varchar({ length: 20 }).default('Libre').notNull(),
	idSucursal: integer("id_sucursal").notNull(),
	createDate: timestamp("create_date", { mode: 'string' }).defaultNow().notNull(),
	createUserId: integer("create_user_id").notNull(),
	updateDate: timestamp("update_date", { mode: 'string' }).defaultNow().notNull(),
	updateUserId: integer("update_user_id").notNull(),
	rowId: bigserial("row_id", { mode: "bigint" }).notNull(),
});

export const sucursalMultimedia = pgTable("sucursal_multimedia", {
	idSucursalMultimedia: bigserial("id_sucursal_multimedia", { mode: "bigint" }).primaryKey().notNull(),
	idSucursal: integer("id_sucursal").notNull(),
	nombre: varchar({ length: 150 }).notNull(),
	descripcion: text(),
	tipoArchivo: varchar("tipo_archivo", { length: 20 }).notNull(),
	urlRecurso: text("url_recurso").notNull(),
	altText: varchar("alt_text", { length: 255 }),
	esPrincipal: boolean("es_principal").default(false),
	createDate: timestamp("create_date", { mode: 'string' }).defaultNow().notNull(),
	createUserId: integer("create_user_id").notNull(),
	updateDate: timestamp("update_date", { mode: 'string' }).defaultNow().notNull(),
	updateUserId: integer("update_user_id").notNull(),
	rowId: bigserial("row_id", { mode: "bigint" }).notNull(),
});

export const productoSucursal = pgTable("producto_sucursal", {
	idProductoSucursal: serial("id_producto_sucursal").primaryKey().notNull(),
	idProducto: integer("id_producto").notNull(),
	idSucursal: integer("id_sucursal").notNull(),
	precioAjustado: numeric("precio_ajustado", { precision: 10, scale:  2 }),
	disponible: boolean().default(true).notNull(),
	createDate: timestamp("create_date", { mode: 'string' }).defaultNow().notNull(),
	createUserId: integer("create_user_id").notNull(),
	updateDate: timestamp("update_date", { mode: 'string' }).defaultNow().notNull(),
	updateUserId: integer("update_user_id").notNull(),
	rowId: bigserial("row_id", { mode: "bigint" }).notNull(),
});

export const toppingSucursal = pgTable("topping_sucursal", {
	idToppingSucursal: serial("id_topping_sucursal").primaryKey().notNull(),
	idTopping: integer("id_topping").notNull(),
	idSucursal: integer("id_sucursal").notNull(),
	disponible: boolean().default(true).notNull(),
	createDate: timestamp("create_date", { mode: 'string' }).defaultNow().notNull(),
	createUserId: integer("create_user_id").notNull(),
	updateDate: timestamp("update_date", { mode: 'string' }).defaultNow().notNull(),
	updateUserId: integer("update_user_id").notNull(),
	rowId: bigserial("row_id", { mode: "bigint" }).notNull(),
});

export const comboSucursal = pgTable("combo_sucursal", {
	idComboSucursal: serial("id_combo_sucursal").primaryKey().notNull(),
	idCombo: integer("id_combo").notNull(),
	idSucursal: integer("id_sucursal").notNull(),
	disponible: boolean().default(true).notNull(),
	createDate: timestamp("create_date", { mode: 'string' }).defaultNow().notNull(),
	createUserId: integer("create_user_id").notNull(),
	updateDate: timestamp("update_date", { mode: 'string' }).defaultNow().notNull(),
	updateUserId: integer("update_user_id").notNull(),
	rowId: bigserial("row_id", { mode: "bigint" }).notNull(),
});

export const promociones = pgTable("promociones", {
	idPromocion: serial("id_promocion").primaryKey().notNull(),
	nombre: varchar({ length: 100 }).notNull(),
	descripcion: text(),
	tipoDescuento: varchar("tipo_descuento", { length: 20 }).default('Porcentaje').notNull(),
	valorDescuento: numeric("valor_descuento", { precision: 10, scale:  2 }).notNull(),
	vigenciaInicio: timestamp("vigencia_inicio", { mode: 'string' }).defaultNow().notNull(),
	vigenciaFin: timestamp("vigencia_fin", { mode: 'string' }).notNull(),
	createDate: timestamp("create_date", { mode: 'string' }).defaultNow().notNull(),
	createUserId: integer("create_user_id").notNull(),
	updateDate: timestamp("update_date", { mode: 'string' }).defaultNow().notNull(),
	updateUserId: integer("update_user_id").notNull(),
	rowId: bigserial("row_id", { mode: "bigint" }).notNull(),
});

export const promocionSucursal = pgTable("promocion_sucursal", {
	idPromocionSucursal: serial("id_promocion_sucursal").primaryKey().notNull(),
	idPromocion: integer("id_promocion").notNull(),
	idSucursal: integer("id_sucursal").notNull(),
	createDate: timestamp("create_date", { mode: 'string' }).defaultNow().notNull(),
	createUserId: integer("create_user_id").notNull(),
	updateDate: timestamp("update_date", { mode: 'string' }).defaultNow().notNull(),
	updateUserId: integer("update_user_id").notNull(),
	rowId: bigserial("row_id", { mode: "bigint" }).notNull(),
});

export const promocionesMultimedia = pgTable("promociones_multimedia", {
	idPromocionMultimedia: bigserial("id_promocion_multimedia", { mode: "bigint" }).primaryKey().notNull(),
	idPromocion: integer("id_promocion").notNull(),
	nombre: varchar({ length: 150 }).notNull(),
	descripcion: text(),
	tipoArchivo: varchar("tipo_archivo", { length: 20 }).notNull(),
	urlRecurso: text("url_recurso").notNull(),
	altText: varchar("alt_text", { length: 255 }),
	esPrincipal: boolean("es_principal").default(false),
	createDate: timestamp("create_date", { mode: 'string' }).defaultNow().notNull(),
	createUserId: integer("create_user_id").notNull(),
	updateDate: timestamp("update_date", { mode: 'string' }).defaultNow().notNull(),
	updateUserId: integer("update_user_id").notNull(),
	rowId: bigserial("row_id", { mode: "bigint" }).notNull(),
}, (table) => [
	foreignKey({
			columns: [table.createUserId],
			foreignColumns: [usuarios.idUsuario],
			name: "promociones_multimedia_create_user_id_fkey"
		}),
	foreignKey({
			columns: [table.idPromocion],
			foreignColumns: [promociones.idPromocion],
			name: "promociones_multimedia_id_promocion_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.updateUserId],
			foreignColumns: [usuarios.idUsuario],
			name: "promociones_multimedia_update_user_id_fkey"
		}),
]);

export const productoGruposToppings = pgTable("producto_grupos_toppings", {
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	idProducto: bigint("id_producto", { mode: "number" }).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	idGrupo: bigint("id_grupo", { mode: "number" }).notNull(),
	createDate: timestamp("create_date", { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	createUserId: bigint("create_user_id", { mode: "number" }).notNull(),
	updateDate: timestamp("update_date", { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	updateUserId: bigint("update_user_id", { mode: "number" }).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	rowId: bigint("row_id", { mode: "number" }).generatedAlwaysAsIdentity({ name: "producto_grupos_toppings_row_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 9223372036854775807, cache: 1 }),
}, (table) => [
	foreignKey({
			columns: [table.createUserId],
			foreignColumns: [usuarios.idUsuario],
			name: "producto_grupos_toppings_create_user_id_fkey"
		}),
	foreignKey({
			columns: [table.createUserId],
			foreignColumns: [usuarios.idUsuario],
			name: "producto_grupos_toppings_create_user_id_usuarios_id_usuario_fk"
		}),
	foreignKey({
			columns: [table.idGrupo],
			foreignColumns: [gruposToppings.idGrupo],
			name: "producto_grupos_toppings_id_grupo_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.idGrupo],
			foreignColumns: [gruposToppings.idGrupo],
			name: "producto_grupos_toppings_id_grupo_grupos_toppings_id_grupo_fk"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.idProducto],
			foreignColumns: [productos.idProducto],
			name: "producto_grupos_toppings_id_producto_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.idProducto],
			foreignColumns: [productos.idProducto],
			name: "producto_grupos_toppings_id_producto_productos_id_producto_fk"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.updateUserId],
			foreignColumns: [usuarios.idUsuario],
			name: "producto_grupos_toppings_update_user_id_fkey"
		}),
	foreignKey({
			columns: [table.updateUserId],
			foreignColumns: [usuarios.idUsuario],
			name: "producto_grupos_toppings_update_user_id_usuarios_id_usuario_fk"
		}),
	primaryKey({ columns: [table.idGrupo, table.idProducto], name: "producto_grupos_toppings_pkey"}),
]);
