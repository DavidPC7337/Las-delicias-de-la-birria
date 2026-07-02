import { relations } from "drizzle-orm";
import { combos, usuarios, comboDetalles, comboMultimedia, productos } from "../schemas";

export const combosRelaciones = relations(combos, ({ one, many }) => ({
  detalles: many(comboDetalles),
  multimedia: many(comboMultimedia),
  createUser: one(usuarios, {
    fields: [combos.createUserId],
    references: [usuarios.idUsuario],
  }),
  updateUser: one(usuarios, {
    fields: [combos.updateUserId],
    references: [usuarios.idUsuario],
  }),
}));

export const comboDetallesRelaciones = relations(comboDetalles, ({ one }) => ({
  combo: one(combos, {
    fields: [comboDetalles.idCombo],
    references: [combos.idCombo],
  }),
  producto: one(productos, {
    fields: [comboDetalles.idProducto],
    references: [productos.idProducto],
  }),
}));

export const comboMultimediaRelaciones = relations(comboMultimedia, ({ one }) => ({
  combo: one(combos, {
    fields: [comboMultimedia.idCombo],
    references: [combos.idCombo],
  }),
}));
