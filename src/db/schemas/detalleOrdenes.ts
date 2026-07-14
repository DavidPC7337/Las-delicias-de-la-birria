import {
  pgTable,
  bigserial,
  integer,
  numeric,
  varchar,
  timestamp,
  foreignKey,
} from "drizzle-orm/pg-core";
import { ordenes } from "./ordenes";
import { productos } from "./productos";
import { combos } from "./combos";
import { toppings } from "./toppings";
import { usuarios } from "./usuarios";

export const detalleOrdenes = pgTable(
  "detalle_ordenes",
  {
    idDetalle: bigserial("id_detalle", { mode: "number" }).primaryKey(),

    idOrden: integer("id_orden")
      .references(() => ordenes.idOrden, { onDelete: "cascade" })
      .notNull(),

    idProducto: integer("id_producto")
      .references(() => productos.idProducto, { onDelete: "set null" }),

    idCombo: integer("id_combo")
      .references(() => combos.idCombo, { onDelete: "set null" }),

    idTopping: integer("id_topping")
      .references(() => toppings.idTopping, { onDelete: "set null" }),

    idDetallePadre: integer("id_detalle_padre"),

    cantidad: integer("cantidad").notNull(),

    precioUnitario: numeric("precio_unitario", { precision: 10, scale: 2 }).notNull(),

    subtotal: numeric("subtotal", { precision: 10, scale: 2 }).notNull(),

    estadoItem: varchar("estado_item", { length: 20 }).default("Pendiente").notNull(),

    tipoItem: varchar("tipo_item", { length: 10 }).default("comida").notNull(),

    createDate: timestamp("create_date").defaultNow().notNull(),

    createUserId: integer("create_user_id")
      .references(() => usuarios.idUsuario)
      .notNull(),

    updateDate: timestamp("update_date").defaultNow().notNull(),

    updateUserId: integer("update_user_id")
      .references(() => usuarios.idUsuario)
      .notNull(),

    rowId: bigserial("row_id", { mode: "bigint" }).notNull(),
  },
  (table) => {
    return {
      detallePadreFk: foreignKey({
        columns: [table.idDetallePadre],
        foreignColumns: [table.idDetalle],
        name: "detalle_ordenes_id_detalle_padre_fk",
      }).onDelete("cascade"),
    };
  },
);
