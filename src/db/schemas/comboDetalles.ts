import {
  mysqlTable,
  int,
  varchar,
  boolean,
  timestamp,
  bigint,
} from "drizzle-orm/mysql-core";
import { combos } from "./combos";
import { productos } from "./productos";
import { usuarios } from "./usuarios";

export const comboDetalles = mysqlTable("combo_detalles", {
  idComboDetalle: int("id_combo_detalle").primaryKey().autoincrement(),
  idCombo: int("id_combo").references(() => combos.idCombo, { onDelete: "cascade" }).notNull(),
  idProducto: int("id_producto").references(() => productos.idProducto, { onDelete: "cascade" }).notNull(),
  cantidad: int("cantidad").notNull().default(1),
  createDate: timestamp("create_date").defaultNow().notNull(),
  createUserId: int("create_user_id").references(() => usuarios.idUsuario).notNull(),
  updateDate: timestamp("update_date").defaultNow().notNull(),
  updateUserId: int("update_user_id").references(() => usuarios.idUsuario).notNull(),
  rowId: bigint("row_id", { mode: "bigint" }),
});
