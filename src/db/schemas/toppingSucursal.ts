import {
  mysqlTable,
  int,
  varchar,
  boolean,
  timestamp,
  bigint,
} from "drizzle-orm/mysql-core";
import { toppings } from "./toppings";
import { sucursales } from "./sucursales";
import { usuarios } from "./usuarios";

export const toppingSucursal = mysqlTable("topping_sucursal", {
  idToppingSucursal: int("id_topping_sucursal").primaryKey().autoincrement(),
  idTopping: int("id_topping").references(() => toppings.idTopping, { onDelete: "cascade" }).notNull(),
  idSucursal: int("id_sucursal").references(() => sucursales.idSucursal, { onDelete: "cascade" }).notNull(),
  disponible: boolean("disponible").default(true).notNull(),
  createDate: timestamp("create_date").defaultNow().notNull(),
  createUserId: int("create_user_id").references(() => usuarios.idUsuario).notNull(),
  updateDate: timestamp("update_date").defaultNow().notNull(),
  updateUserId: int("update_user_id").references(() => usuarios.idUsuario).notNull(),
  rowId: bigint("row_id", { mode: "bigint" }),
});
