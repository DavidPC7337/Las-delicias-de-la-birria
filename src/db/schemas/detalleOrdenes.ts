import {
  mysqlTable,
  int,
  varchar,
  decimal,
  timestamp,
  bigint,
} from "drizzle-orm/mysql-core";
import { ordenes } from "./ordenes";
import { productos } from "./productos";
import { combos } from "./combos";
import { toppings } from "./toppings";
import { usuarios } from "./usuarios";

export const detalleOrdenes = mysqlTable(
  "detalle_ordenes",
  {
    idDetalle: bigint("id_detalle", { mode: "number" }).primaryKey().autoincrement(),
    idOrden: int("id_orden").references(() => ordenes.idOrden, { onDelete: "cascade" }).notNull(),
    idProducto: int("id_producto").references(() => productos.idProducto, { onDelete: "set null" }),
    idCombo: int("id_combo").references(() => combos.idCombo, { onDelete: "set null" }),
    idTopping: int("id_topping").references(() => toppings.idTopping, { onDelete: "set null" }),
    idDetallePadre: int("id_detalle_padre"),
    cantidad: int("cantidad").notNull(),
    precioUnitario: decimal("precio_unitario", { precision: 10, scale: 2 }).notNull(),
    subtotal: decimal("subtotal", { precision: 10, scale: 2 }).notNull(),
    estadoItem: varchar("estado_item", { length: 20 }).default("Pendiente").notNull(),
    tipoItem: varchar("tipo_item", { length: 10 }).default("comida").notNull(),
    createDate: timestamp("create_date").defaultNow().notNull(),
    createUserId: int("create_user_id").references(() => usuarios.idUsuario).notNull(),
    updateDate: timestamp("update_date").defaultNow().notNull(),
    updateUserId: int("update_user_id").references(() => usuarios.idUsuario).notNull(),
    rowId: bigint("row_id", { mode: "bigint" }),
  },
);
