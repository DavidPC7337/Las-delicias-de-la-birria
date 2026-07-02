import { relations } from "drizzle-orm";
import { productoSucursal, productos, sucursales, usuarios } from "../schemas";

export const productoSucursalRelaciones = relations(productoSucursal, ({ one }) => ({
  producto: one(productos, {
    fields: [productoSucursal.idProducto],
    references: [productos.idProducto],
  }),
  sucursal: one(sucursales, {
    fields: [productoSucursal.idSucursal],
    references: [sucursales.idSucursal],
  }),
  createUser: one(usuarios, {
    fields: [productoSucursal.createUserId],
    references: [usuarios.idUsuario],
  }),
  updateUser: one(usuarios, {
    fields: [productoSucursal.updateUserId],
    references: [usuarios.idUsuario],
  }),
}));
