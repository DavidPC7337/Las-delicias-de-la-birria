import { relations } from "drizzle-orm";
import { toppingSucursal, toppings, sucursales, usuarios } from "../schemas";

export const toppingSucursalRelaciones = relations(toppingSucursal, ({ one }) => ({
  topping: one(toppings, {
    fields: [toppingSucursal.idTopping],
    references: [toppings.idTopping],
  }),
  sucursal: one(sucursales, {
    fields: [toppingSucursal.idSucursal],
    references: [sucursales.idSucursal],
  }),
  createUser: one(usuarios, {
    fields: [toppingSucursal.createUserId],
    references: [usuarios.idUsuario],
  }),
  updateUser: one(usuarios, {
    fields: [toppingSucursal.updateUserId],
    references: [usuarios.idUsuario],
  }),
}));
