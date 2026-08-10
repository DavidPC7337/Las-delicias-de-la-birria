import {
  mysqlTable,
  int,
  varchar,
  text,
  decimal,
  timestamp,
  date,
  bigint,
} from "drizzle-orm/mysql-core";
import { usuarios } from "./usuarios";

export const combos = mysqlTable("combos", {
  idCombo: int("id_combo").primaryKey().autoincrement(),
  nombre: varchar("nombre", { length: 100 }).notNull(),
  descripcion: text("descripcion"),
  precio: decimal("precio", { precision: 10, scale: 2 }).notNull(),
  vigenciaHasta: date("vigencia_hasta"),
  createDate: timestamp("create_date").defaultNow().notNull(),
  createUserId: int("create_user_id").references(() => usuarios.idUsuario).notNull(),
  updateDate: timestamp("update_date").defaultNow().notNull(),
  updateUserId: int("update_user_id").references(() => usuarios.idUsuario).notNull(),
  rowId: bigint("row_id", { mode: "bigint" }),
});
