import {
  mysqlTable,
  int,
  boolean,
  timestamp,
  bigint,
} from "drizzle-orm/mysql-core";
import { productos } from "./productos";
import { sucursales } from "./sucursales";
import { usuarios } from "./usuarios";

export const productoSucursal = mysqlTable("producto_sucursal", {
  idProductoSucursal: int("id_producto_sucursal").primaryKey().autoincrement(),
  idProducto: int("id_producto").references(() => productos.idProducto, { onDelete: "cascade" }).notNull(),
  idSucursal: int("id_sucursal").references(() => sucursales.idSucursal, { onDelete: "cascade" }).notNull(),
  disponible: boolean("disponible").default(true).notNull(),
  createDate: timestamp("create_date").defaultNow().notNull(),
  createUserId: int("create_user_id").references(() => usuarios.idUsuario).notNull(),
  updateDate: timestamp("update_date").defaultNow().notNull(),
  updateUserId: int("update_user_id").references(() => usuarios.idUsuario).notNull(),
  rowId: bigint("row_id", { mode: "bigint" }),
});
