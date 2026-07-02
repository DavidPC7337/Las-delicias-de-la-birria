import { relations } from "drizzle-orm";
import {
  ordenes,
  sucursales,
  clientes,
  direccionesClientes,
  mesas,
  usuarios,
  promociones,
  detalleOrdenes,
} from "../schemas";

export const ordenesRelaciones = relations(ordenes, ({ one, many }) => ({
  sucursal: one(sucursales, {
    fields: [ordenes.idSucursal],
    references: [sucursales.idSucursal],
  }),
  cliente: one(clientes, {
    fields: [ordenes.idCliente],
    references: [clientes.idCliente],
  }),
  direccion: one(direccionesClientes, {
    fields: [ordenes.idDireccion],
    references: [direccionesClientes.idDireccion],
  }),
  mesa: one(mesas, {
    fields: [ordenes.idMesa],
    references: [mesas.idMesa],
  }),
  repartidor: one(usuarios, {
    fields: [ordenes.idRepartidor],
    references: [usuarios.idUsuario],
  }),
  promocion: one(promociones, {
    fields: [ordenes.idPromocion],
    references: [promociones.idPromocion],
  }),
  detalles: many(detalleOrdenes),
  createUser: one(usuarios, {
    fields: [ordenes.createUserId],
    references: [usuarios.idUsuario],
  }),
  updateUser: one(usuarios, {
    fields: [ordenes.updateUserId],
    references: [usuarios.idUsuario],
  }),
}));
