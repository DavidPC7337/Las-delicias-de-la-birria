import { relations } from "drizzle-orm";
import {
  detalleOrdenes,
  ordenes,
  productos,
  combos,
  toppings,
  usuarios,
} from "../schemas";

export const detalleOrdenesRelaciones = relations(detalleOrdenes, ({ one, many }) => ({
  orden: one(ordenes, {
    fields: [detalleOrdenes.idOrden],
    references: [ordenes.idOrden],
  }),
  producto: one(productos, {
    fields: [detalleOrdenes.idProducto],
    references: [productos.idProducto],
  }),
  combo: one(combos, {
    fields: [detalleOrdenes.idCombo],
    references: [combos.idCombo],
  }),
  topping: one(toppings, {
    fields: [detalleOrdenes.idTopping],
    references: [toppings.idTopping],
  }),
  detallePadre: one(detalleOrdenes, {
    fields: [detalleOrdenes.idDetallePadre],
    references: [detalleOrdenes.idDetalle],
  }),
  hijos: many(detalleOrdenes, {
    relationName: "detalleHijos",
  }),
  createUser: one(usuarios, {
    fields: [detalleOrdenes.createUserId],
    references: [usuarios.idUsuario],
  }),
  updateUser: one(usuarios, {
    fields: [detalleOrdenes.updateUserId],
    references: [usuarios.idUsuario],
  }),
}));
