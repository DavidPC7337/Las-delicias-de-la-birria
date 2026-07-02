import { relations } from "drizzle-orm";
import { mesas, sucursales, usuarios, ordenes } from "../schemas";

export const mesasRelaciones = relations(mesas, ({ one, many }) => ({
  sucursal: one(sucursales, {
    fields: [mesas.idSucursal],
    references: [sucursales.idSucursal],
  }),
  ordenes: many(ordenes),
  createUser: one(usuarios, {
    fields: [mesas.createUserId],
    references: [usuarios.idUsuario],
  }),
  updateUser: one(usuarios, {
    fields: [mesas.updateUserId],
    references: [usuarios.idUsuario],
  }),
}));
