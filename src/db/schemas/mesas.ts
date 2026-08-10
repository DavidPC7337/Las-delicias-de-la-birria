import {
  mysqlTable,
  int,
  varchar,
  timestamp,
  bigint,
} from "drizzle-orm/mysql-core";
import { sucursales } from "./sucursales";
import { usuarios } from "./usuarios";

export const mesas = mysqlTable("mesas", {
  idMesa: int("id_mesa").primaryKey().autoincrement(),
  idSucursal: int("id_sucursal").references(() => sucursales.idSucursal, { onDelete: "cascade" }).notNull(),
  numeroMesa: int("numero_mesa").notNull(),
  capacidad: int("capacidad").default(4).notNull(),
  estado: varchar("estado", { length: 30 }).default("Libre").notNull(),
  createDate: timestamp("create_date").defaultNow().notNull(),
  createUserId: int("create_user_id").references(() => usuarios.idUsuario).notNull(),
  updateDate: timestamp("update_date").defaultNow().notNull(),
  updateUserId: int("update_user_id").references(() => usuarios.idUsuario).notNull(),
  rowId: bigint("row_id", { mode: "bigint" }),
});
