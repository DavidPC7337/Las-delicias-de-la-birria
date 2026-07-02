import { relations } from "drizzle-orm";
import {
  promociones,
  usuarios,
  promocionesDetalles,
  promocionesMultimedia,
  promocionSucursal,
  ordenes,
  productos,
  combos,
  sucursales,
} from "../schemas";

export const promocionesRelaciones = relations(promociones, ({ one, many }) => ({
  detalles: many(promocionesDetalles),
  multimedia: many(promocionesMultimedia),
  sucursales: many(promocionSucursal),
  ordenes: many(ordenes),
  createUser: one(usuarios, {
    fields: [promociones.createUserId],
    references: [usuarios.idUsuario],
  }),
  updateUser: one(usuarios, {
    fields: [promociones.updateUserId],
    references: [usuarios.idUsuario],
  }),
}));

export const promocionesDetallesRelaciones = relations(promocionesDetalles, ({ one }) => ({
  promocion: one(promociones, {
    fields: [promocionesDetalles.idPromocion],
    references: [promociones.idPromocion],
  }),
  producto: one(productos, {
    fields: [promocionesDetalles.idProducto],
    references: [productos.idProducto],
  }),
  combo: one(combos, {
    fields: [promocionesDetalles.idCombo],
    references: [combos.idCombo],
  }),
}));

export const promocionesMultimediaRelaciones = relations(promocionesMultimedia, ({ one }) => ({
  promocion: one(promociones, {
    fields: [promocionesMultimedia.idPromocion],
    references: [promociones.idPromocion],
  }),
}));

export const promocionSucursalRelaciones = relations(promocionSucursal, ({ one }) => ({
  promocion: one(promociones, {
    fields: [promocionSucursal.idPromocion],
    references: [promociones.idPromocion],
  }),
  sucursal: one(sucursales, {
    fields: [promocionSucursal.idSucursal],
    references: [sucursales.idSucursal],
  }),
}));
