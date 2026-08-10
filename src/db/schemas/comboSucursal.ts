import {
  mysqlTable,
  int,
  boolean,
  timestamp,
  bigint,
} from "drizzle-orm/mysql-core";
import { combos } from "./combos";
import { sucursales } from "./sucursales";
import { usuarios } from "./usuarios";

export const comboSucursal = mysqlTable("combo_sucursal", {
  idComboSucursal: int("id_combo_sucursal").primaryKey().autoincrement(),
  idCombo: int("id_combo").references(() => combos.idCombo, { onDelete: "cascade" }).notNull(),
  idSucursal: int("id_sucursal").references(() => sucursales.idSucursal, { onDelete: "cascade" }).notNull(),
  disponible: boolean("disponible").default(true).notNull(),
  createDate: timestamp("create_date").defaultNow().notNull(),
  createUserId: int("create_user_id").references(() => usuarios.idUsuario).notNull(),
  updateDate: timestamp("update_date").defaultNow().notNull(),
  updateUserId: int("update_user_id").references(() => usuarios.idUsuario).notNull(),
  rowId: bigint("row_id", { mode: "bigint" }),
});
