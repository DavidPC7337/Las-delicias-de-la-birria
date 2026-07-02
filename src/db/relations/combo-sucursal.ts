import { relations } from "drizzle-orm";
import { comboSucursal, combos, sucursales, usuarios } from "../schemas";

export const comboSucursalRelaciones = relations(comboSucursal, ({ one }) => ({
  combo: one(combos, {
    fields: [comboSucursal.idCombo],
    references: [combos.idCombo],
  }),
  sucursal: one(sucursales, {
    fields: [comboSucursal.idSucursal],
    references: [sucursales.idSucursal],
  }),
  createUser: one(usuarios, {
    fields: [comboSucursal.createUserId],
    references: [usuarios.idUsuario],
  }),
  updateUser: one(usuarios, {
    fields: [comboSucursal.updateUserId],
    references: [usuarios.idUsuario],
  }),
}));
