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
import { categorias } from "./categorias";
import { usuarios } from "./usuarios";

export const productos = mysqlTable("productos", {
  idProducto: int("id_producto").primaryKey().autoincrement(),
  idCategoria: int("id_categoria").references(() => categorias.idCategoria).notNull(),
  nombre: varchar("nombre", { length: 100 }).notNull(),
  descripcion: text("descripcion"),
  gramaje: varchar("gramaje", { length: 50 }),
  precio: decimal("precio", { precision: 10, scale: 2 }).notNull(),
  vigenciaHasta: date("vigencia_hasta"),
  createDate: timestamp("create_date").defaultNow().notNull(),
  createUserId: int("create_user_id").references(() => usuarios.idUsuario).notNull(),
  updateDate: timestamp("update_date").defaultNow().notNull(),
  updateUserId: int("update_user_id").references(() => usuarios.idUsuario).notNull(),
  rowId: bigint("row_id", { mode: "bigint" }),
});
