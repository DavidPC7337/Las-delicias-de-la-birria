import { relations } from "drizzle-orm/relations";
import { usuarios, productoMultimedia, productos, gruposToppings, toppings, direccionesClientes, empresas, sucursal, categorias, combos, comboDetalles, comboMultimedia, ordenes, clientes, detalleOrdenes, promocionesMultimedia, promociones, productoGruposToppings } from "./schema";

export const usuariosRelations = relations(usuarios, ({one, many}) => ({
	usuario_updateUserId: one(usuarios, {
		fields: [usuarios.updateUserId],
		references: [usuarios.idUsuario],
		relationName: "usuarios_updateUserId_usuarios_idUsuario"
	}),
	usuarios_updateUserId: many(usuarios, {
		relationName: "usuarios_updateUserId_usuarios_idUsuario"
	}),
	usuario_createUserId: one(usuarios, {
		fields: [usuarios.createUserId],
		references: [usuarios.idUsuario],
		relationName: "usuarios_createUserId_usuarios_idUsuario"
	}),
	usuarios_createUserId: many(usuarios, {
		relationName: "usuarios_createUserId_usuarios_idUsuario"
	}),
	productoMultimedias_createUserId: many(productoMultimedia, {
		relationName: "productoMultimedia_createUserId_usuarios_idUsuario"
	}),
	productoMultimedias_createUserId: many(productoMultimedia, {
		relationName: "productoMultimedia_createUserId_usuarios_idUsuario"
	}),
	productoMultimedias_updateUserId: many(productoMultimedia, {
		relationName: "productoMultimedia_updateUserId_usuarios_idUsuario"
	}),
	productoMultimedias_updateUserId: many(productoMultimedia, {
		relationName: "productoMultimedia_updateUserId_usuarios_idUsuario"
	}),
	gruposToppings_createUserId: many(gruposToppings, {
		relationName: "gruposToppings_createUserId_usuarios_idUsuario"
	}),
	gruposToppings_createUserId: many(gruposToppings, {
		relationName: "gruposToppings_createUserId_usuarios_idUsuario"
	}),
	gruposToppings_updateUserId: many(gruposToppings, {
		relationName: "gruposToppings_updateUserId_usuarios_idUsuario"
	}),
	gruposToppings_updateUserId: many(gruposToppings, {
		relationName: "gruposToppings_updateUserId_usuarios_idUsuario"
	}),
	toppings_createUserId: many(toppings, {
		relationName: "toppings_createUserId_usuarios_idUsuario"
	}),
	toppings_createUserId: many(toppings, {
		relationName: "toppings_createUserId_usuarios_idUsuario"
	}),
	toppings_updateUserId: many(toppings, {
		relationName: "toppings_updateUserId_usuarios_idUsuario"
	}),
	toppings_updateUserId: many(toppings, {
		relationName: "toppings_updateUserId_usuarios_idUsuario"
	}),
	direccionesClientes_createUserId: many(direccionesClientes, {
		relationName: "direccionesClientes_createUserId_usuarios_idUsuario"
	}),
	direccionesClientes_updateUserId: many(direccionesClientes, {
		relationName: "direccionesClientes_updateUserId_usuarios_idUsuario"
	}),
	empresas_createUserId: many(empresas, {
		relationName: "empresas_createUserId_usuarios_idUsuario"
	}),
	empresas_updateUserId: many(empresas, {
		relationName: "empresas_updateUserId_usuarios_idUsuario"
	}),
	sucursals_createUserId: many(sucursal, {
		relationName: "sucursal_createUserId_usuarios_idUsuario"
	}),
	sucursals_updateUserId: many(sucursal, {
		relationName: "sucursal_updateUserId_usuarios_idUsuario"
	}),
	categorias_createUserId: many(categorias, {
		relationName: "categorias_createUserId_usuarios_idUsuario"
	}),
	categorias_updateUserId: many(categorias, {
		relationName: "categorias_updateUserId_usuarios_idUsuario"
	}),
	productos_createUserId: many(productos, {
		relationName: "productos_createUserId_usuarios_idUsuario"
	}),
	productos_updateUserId: many(productos, {
		relationName: "productos_updateUserId_usuarios_idUsuario"
	}),
	combos_createUserId: many(combos, {
		relationName: "combos_createUserId_usuarios_idUsuario"
	}),
	combos_updateUserId: many(combos, {
		relationName: "combos_updateUserId_usuarios_idUsuario"
	}),
	comboDetalles_createUserId: many(comboDetalles, {
		relationName: "comboDetalles_createUserId_usuarios_idUsuario"
	}),
	comboDetalles_updateUserId: many(comboDetalles, {
		relationName: "comboDetalles_updateUserId_usuarios_idUsuario"
	}),
	comboMultimedias_createUserId: many(comboMultimedia, {
		relationName: "comboMultimedia_createUserId_usuarios_idUsuario"
	}),
	comboMultimedias_updateUserId: many(comboMultimedia, {
		relationName: "comboMultimedia_updateUserId_usuarios_idUsuario"
	}),
	ordenes_createUserId: many(ordenes, {
		relationName: "ordenes_createUserId_usuarios_idUsuario"
	}),
	ordenes_idRepartidor: many(ordenes, {
		relationName: "ordenes_idRepartidor_usuarios_idUsuario"
	}),
	ordenes_updateUserId: many(ordenes, {
		relationName: "ordenes_updateUserId_usuarios_idUsuario"
	}),
	detalleOrdenes_createUserId: many(detalleOrdenes, {
		relationName: "detalleOrdenes_createUserId_usuarios_idUsuario"
	}),
	detalleOrdenes_updateUserId: many(detalleOrdenes, {
		relationName: "detalleOrdenes_updateUserId_usuarios_idUsuario"
	}),
	promocionesMultimedias_createUserId: many(promocionesMultimedia, {
		relationName: "promocionesMultimedia_createUserId_usuarios_idUsuario"
	}),
	promocionesMultimedias_updateUserId: many(promocionesMultimedia, {
		relationName: "promocionesMultimedia_updateUserId_usuarios_idUsuario"
	}),
	productoGruposToppings_createUserId: many(productoGruposToppings, {
		relationName: "productoGruposToppings_createUserId_usuarios_idUsuario"
	}),
	productoGruposToppings_createUserId: many(productoGruposToppings, {
		relationName: "productoGruposToppings_createUserId_usuarios_idUsuario"
	}),
	productoGruposToppings_updateUserId: many(productoGruposToppings, {
		relationName: "productoGruposToppings_updateUserId_usuarios_idUsuario"
	}),
	productoGruposToppings_updateUserId: many(productoGruposToppings, {
		relationName: "productoGruposToppings_updateUserId_usuarios_idUsuario"
	}),
}));

export const productoMultimediaRelations = relations(productoMultimedia, ({one}) => ({
	usuario_createUserId: one(usuarios, {
		fields: [productoMultimedia.createUserId],
		references: [usuarios.idUsuario],
		relationName: "productoMultimedia_createUserId_usuarios_idUsuario"
	}),
	usuario_createUserId: one(usuarios, {
		fields: [productoMultimedia.createUserId],
		references: [usuarios.idUsuario],
		relationName: "productoMultimedia_createUserId_usuarios_idUsuario"
	}),
	producto_idProducto: one(productos, {
		fields: [productoMultimedia.idProducto],
		references: [productos.idProducto],
		relationName: "productoMultimedia_idProducto_productos_idProducto"
	}),
	producto_idProducto: one(productos, {
		fields: [productoMultimedia.idProducto],
		references: [productos.idProducto],
		relationName: "productoMultimedia_idProducto_productos_idProducto"
	}),
	usuario_updateUserId: one(usuarios, {
		fields: [productoMultimedia.updateUserId],
		references: [usuarios.idUsuario],
		relationName: "productoMultimedia_updateUserId_usuarios_idUsuario"
	}),
	usuario_updateUserId: one(usuarios, {
		fields: [productoMultimedia.updateUserId],
		references: [usuarios.idUsuario],
		relationName: "productoMultimedia_updateUserId_usuarios_idUsuario"
	}),
}));

export const productosRelations = relations(productos, ({one, many}) => ({
	productoMultimedias_idProducto: many(productoMultimedia, {
		relationName: "productoMultimedia_idProducto_productos_idProducto"
	}),
	productoMultimedias_idProducto: many(productoMultimedia, {
		relationName: "productoMultimedia_idProducto_productos_idProducto"
	}),
	usuario_createUserId: one(usuarios, {
		fields: [productos.createUserId],
		references: [usuarios.idUsuario],
		relationName: "productos_createUserId_usuarios_idUsuario"
	}),
	categoria: one(categorias, {
		fields: [productos.idCategoria],
		references: [categorias.idCategoria]
	}),
	usuario_updateUserId: one(usuarios, {
		fields: [productos.updateUserId],
		references: [usuarios.idUsuario],
		relationName: "productos_updateUserId_usuarios_idUsuario"
	}),
	comboDetalles: many(comboDetalles),
	detalleOrdenes: many(detalleOrdenes),
	productoGruposToppings_idProducto: many(productoGruposToppings, {
		relationName: "productoGruposToppings_idProducto_productos_idProducto"
	}),
	productoGruposToppings_idProducto: many(productoGruposToppings, {
		relationName: "productoGruposToppings_idProducto_productos_idProducto"
	}),
}));

export const gruposToppingsRelations = relations(gruposToppings, ({one, many}) => ({
	usuario_createUserId: one(usuarios, {
		fields: [gruposToppings.createUserId],
		references: [usuarios.idUsuario],
		relationName: "gruposToppings_createUserId_usuarios_idUsuario"
	}),
	usuario_createUserId: one(usuarios, {
		fields: [gruposToppings.createUserId],
		references: [usuarios.idUsuario],
		relationName: "gruposToppings_createUserId_usuarios_idUsuario"
	}),
	usuario_updateUserId: one(usuarios, {
		fields: [gruposToppings.updateUserId],
		references: [usuarios.idUsuario],
		relationName: "gruposToppings_updateUserId_usuarios_idUsuario"
	}),
	usuario_updateUserId: one(usuarios, {
		fields: [gruposToppings.updateUserId],
		references: [usuarios.idUsuario],
		relationName: "gruposToppings_updateUserId_usuarios_idUsuario"
	}),
	toppings_idGrupo: many(toppings, {
		relationName: "toppings_idGrupo_gruposToppings_idGrupo"
	}),
	toppings_idGrupo: many(toppings, {
		relationName: "toppings_idGrupo_gruposToppings_idGrupo"
	}),
	productoGruposToppings_idGrupo: many(productoGruposToppings, {
		relationName: "productoGruposToppings_idGrupo_gruposToppings_idGrupo"
	}),
	productoGruposToppings_idGrupo: many(productoGruposToppings, {
		relationName: "productoGruposToppings_idGrupo_gruposToppings_idGrupo"
	}),
}));

export const toppingsRelations = relations(toppings, ({one, many}) => ({
	usuario_createUserId: one(usuarios, {
		fields: [toppings.createUserId],
		references: [usuarios.idUsuario],
		relationName: "toppings_createUserId_usuarios_idUsuario"
	}),
	usuario_createUserId: one(usuarios, {
		fields: [toppings.createUserId],
		references: [usuarios.idUsuario],
		relationName: "toppings_createUserId_usuarios_idUsuario"
	}),
	gruposTopping_idGrupo: one(gruposToppings, {
		fields: [toppings.idGrupo],
		references: [gruposToppings.idGrupo],
		relationName: "toppings_idGrupo_gruposToppings_idGrupo"
	}),
	gruposTopping_idGrupo: one(gruposToppings, {
		fields: [toppings.idGrupo],
		references: [gruposToppings.idGrupo],
		relationName: "toppings_idGrupo_gruposToppings_idGrupo"
	}),
	usuario_updateUserId: one(usuarios, {
		fields: [toppings.updateUserId],
		references: [usuarios.idUsuario],
		relationName: "toppings_updateUserId_usuarios_idUsuario"
	}),
	usuario_updateUserId: one(usuarios, {
		fields: [toppings.updateUserId],
		references: [usuarios.idUsuario],
		relationName: "toppings_updateUserId_usuarios_idUsuario"
	}),
	detalleOrdenes: many(detalleOrdenes),
}));

export const direccionesClientesRelations = relations(direccionesClientes, ({one, many}) => ({
	usuario_createUserId: one(usuarios, {
		fields: [direccionesClientes.createUserId],
		references: [usuarios.idUsuario],
		relationName: "direccionesClientes_createUserId_usuarios_idUsuario"
	}),
	usuario_updateUserId: one(usuarios, {
		fields: [direccionesClientes.updateUserId],
		references: [usuarios.idUsuario],
		relationName: "direccionesClientes_updateUserId_usuarios_idUsuario"
	}),
	ordenes: many(ordenes),
}));

export const empresasRelations = relations(empresas, ({one, many}) => ({
	usuario_createUserId: one(usuarios, {
		fields: [empresas.createUserId],
		references: [usuarios.idUsuario],
		relationName: "empresas_createUserId_usuarios_idUsuario"
	}),
	usuario_updateUserId: one(usuarios, {
		fields: [empresas.updateUserId],
		references: [usuarios.idUsuario],
		relationName: "empresas_updateUserId_usuarios_idUsuario"
	}),
	sucursals: many(sucursal),
}));

export const sucursalRelations = relations(sucursal, ({one, many}) => ({
	usuario_createUserId: one(usuarios, {
		fields: [sucursal.createUserId],
		references: [usuarios.idUsuario],
		relationName: "sucursal_createUserId_usuarios_idUsuario"
	}),
	empresa: one(empresas, {
		fields: [sucursal.idEmpresa],
		references: [empresas.idEmpresa]
	}),
	usuario_updateUserId: one(usuarios, {
		fields: [sucursal.updateUserId],
		references: [usuarios.idUsuario],
		relationName: "sucursal_updateUserId_usuarios_idUsuario"
	}),
	ordenes: many(ordenes),
}));

export const categoriasRelations = relations(categorias, ({one, many}) => ({
	usuario_createUserId: one(usuarios, {
		fields: [categorias.createUserId],
		references: [usuarios.idUsuario],
		relationName: "categorias_createUserId_usuarios_idUsuario"
	}),
	usuario_updateUserId: one(usuarios, {
		fields: [categorias.updateUserId],
		references: [usuarios.idUsuario],
		relationName: "categorias_updateUserId_usuarios_idUsuario"
	}),
	productos: many(productos),
}));

export const combosRelations = relations(combos, ({one, many}) => ({
	usuario_createUserId: one(usuarios, {
		fields: [combos.createUserId],
		references: [usuarios.idUsuario],
		relationName: "combos_createUserId_usuarios_idUsuario"
	}),
	usuario_updateUserId: one(usuarios, {
		fields: [combos.updateUserId],
		references: [usuarios.idUsuario],
		relationName: "combos_updateUserId_usuarios_idUsuario"
	}),
	comboDetalles: many(comboDetalles),
	comboMultimedias: many(comboMultimedia),
	detalleOrdenes: many(detalleOrdenes),
}));

export const comboDetallesRelations = relations(comboDetalles, ({one}) => ({
	usuario_createUserId: one(usuarios, {
		fields: [comboDetalles.createUserId],
		references: [usuarios.idUsuario],
		relationName: "comboDetalles_createUserId_usuarios_idUsuario"
	}),
	combo: one(combos, {
		fields: [comboDetalles.idCombo],
		references: [combos.idCombo]
	}),
	producto: one(productos, {
		fields: [comboDetalles.idProducto],
		references: [productos.idProducto]
	}),
	usuario_updateUserId: one(usuarios, {
		fields: [comboDetalles.updateUserId],
		references: [usuarios.idUsuario],
		relationName: "comboDetalles_updateUserId_usuarios_idUsuario"
	}),
}));

export const comboMultimediaRelations = relations(comboMultimedia, ({one}) => ({
	usuario_createUserId: one(usuarios, {
		fields: [comboMultimedia.createUserId],
		references: [usuarios.idUsuario],
		relationName: "comboMultimedia_createUserId_usuarios_idUsuario"
	}),
	combo: one(combos, {
		fields: [comboMultimedia.idCombo],
		references: [combos.idCombo]
	}),
	usuario_updateUserId: one(usuarios, {
		fields: [comboMultimedia.updateUserId],
		references: [usuarios.idUsuario],
		relationName: "comboMultimedia_updateUserId_usuarios_idUsuario"
	}),
}));

export const ordenesRelations = relations(ordenes, ({one, many}) => ({
	usuario_createUserId: one(usuarios, {
		fields: [ordenes.createUserId],
		references: [usuarios.idUsuario],
		relationName: "ordenes_createUserId_usuarios_idUsuario"
	}),
	cliente: one(clientes, {
		fields: [ordenes.idCliente],
		references: [clientes.idCliente]
	}),
	direccionesCliente: one(direccionesClientes, {
		fields: [ordenes.idDireccion],
		references: [direccionesClientes.idDireccion]
	}),
	usuario_idRepartidor: one(usuarios, {
		fields: [ordenes.idRepartidor],
		references: [usuarios.idUsuario],
		relationName: "ordenes_idRepartidor_usuarios_idUsuario"
	}),
	sucursal: one(sucursal, {
		fields: [ordenes.idSucursal],
		references: [sucursal.idSucursal]
	}),
	usuario_updateUserId: one(usuarios, {
		fields: [ordenes.updateUserId],
		references: [usuarios.idUsuario],
		relationName: "ordenes_updateUserId_usuarios_idUsuario"
	}),
	detalleOrdenes: many(detalleOrdenes),
}));

export const clientesRelations = relations(clientes, ({many}) => ({
	ordenes: many(ordenes),
}));

export const detalleOrdenesRelations = relations(detalleOrdenes, ({one, many}) => ({
	usuario_createUserId: one(usuarios, {
		fields: [detalleOrdenes.createUserId],
		references: [usuarios.idUsuario],
		relationName: "detalleOrdenes_createUserId_usuarios_idUsuario"
	}),
	combo: one(combos, {
		fields: [detalleOrdenes.idCombo],
		references: [combos.idCombo]
	}),
	detalleOrdene: one(detalleOrdenes, {
		fields: [detalleOrdenes.idDetallePadre],
		references: [detalleOrdenes.idDetalle],
		relationName: "detalleOrdenes_idDetallePadre_detalleOrdenes_idDetalle"
	}),
	detalleOrdenes: many(detalleOrdenes, {
		relationName: "detalleOrdenes_idDetallePadre_detalleOrdenes_idDetalle"
	}),
	ordene: one(ordenes, {
		fields: [detalleOrdenes.idOrden],
		references: [ordenes.idOrden]
	}),
	producto: one(productos, {
		fields: [detalleOrdenes.idProducto],
		references: [productos.idProducto]
	}),
	topping: one(toppings, {
		fields: [detalleOrdenes.idTopping],
		references: [toppings.idTopping]
	}),
	usuario_updateUserId: one(usuarios, {
		fields: [detalleOrdenes.updateUserId],
		references: [usuarios.idUsuario],
		relationName: "detalleOrdenes_updateUserId_usuarios_idUsuario"
	}),
}));

export const promocionesMultimediaRelations = relations(promocionesMultimedia, ({one}) => ({
	usuario_createUserId: one(usuarios, {
		fields: [promocionesMultimedia.createUserId],
		references: [usuarios.idUsuario],
		relationName: "promocionesMultimedia_createUserId_usuarios_idUsuario"
	}),
	promocione: one(promociones, {
		fields: [promocionesMultimedia.idPromocion],
		references: [promociones.idPromocion]
	}),
	usuario_updateUserId: one(usuarios, {
		fields: [promocionesMultimedia.updateUserId],
		references: [usuarios.idUsuario],
		relationName: "promocionesMultimedia_updateUserId_usuarios_idUsuario"
	}),
}));

export const promocionesRelations = relations(promociones, ({many}) => ({
	promocionesMultimedias: many(promocionesMultimedia),
}));

export const productoGruposToppingsRelations = relations(productoGruposToppings, ({one}) => ({
	usuario_createUserId: one(usuarios, {
		fields: [productoGruposToppings.createUserId],
		references: [usuarios.idUsuario],
		relationName: "productoGruposToppings_createUserId_usuarios_idUsuario"
	}),
	usuario_createUserId: one(usuarios, {
		fields: [productoGruposToppings.createUserId],
		references: [usuarios.idUsuario],
		relationName: "productoGruposToppings_createUserId_usuarios_idUsuario"
	}),
	gruposTopping_idGrupo: one(gruposToppings, {
		fields: [productoGruposToppings.idGrupo],
		references: [gruposToppings.idGrupo],
		relationName: "productoGruposToppings_idGrupo_gruposToppings_idGrupo"
	}),
	gruposTopping_idGrupo: one(gruposToppings, {
		fields: [productoGruposToppings.idGrupo],
		references: [gruposToppings.idGrupo],
		relationName: "productoGruposToppings_idGrupo_gruposToppings_idGrupo"
	}),
	producto_idProducto: one(productos, {
		fields: [productoGruposToppings.idProducto],
		references: [productos.idProducto],
		relationName: "productoGruposToppings_idProducto_productos_idProducto"
	}),
	producto_idProducto: one(productos, {
		fields: [productoGruposToppings.idProducto],
		references: [productos.idProducto],
		relationName: "productoGruposToppings_idProducto_productos_idProducto"
	}),
	usuario_updateUserId: one(usuarios, {
		fields: [productoGruposToppings.updateUserId],
		references: [usuarios.idUsuario],
		relationName: "productoGruposToppings_updateUserId_usuarios_idUsuario"
	}),
	usuario_updateUserId: one(usuarios, {
		fields: [productoGruposToppings.updateUserId],
		references: [usuarios.idUsuario],
		relationName: "productoGruposToppings_updateUserId_usuarios_idUsuario"
	}),
}));