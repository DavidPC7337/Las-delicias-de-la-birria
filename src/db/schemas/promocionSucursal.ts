import {
  mysqlTable,
  int,
  varchar,
  boolean,
  timestamp,
  bigint,
} from "drizzle-orm/mysql-core";
import { promociones } from "./promociones";
import { sucursales } from "./sucursales";
import { usuarios } from "./usuarios";

export const promocionSucursal = mysqlTable("promocion_sucursal", {
  idPromocionSucursal: int("id_promocion_sucursal").primaryKey().autoincrement(),
  idPromocion: int("id_promocion").references(() => promociones.idPromocion, { onDelete: "cascade" }).notNull(),
  idSucursal: int("id_sucursal").references(() => sucursales.idSucursal, { onDelete: "cascade" }).notNull(),
  createDate: timestamp("create_date").defaultNow().notNull(),
  createUserId: int("create_user_id").references(() => usuarios.idUsuario).notNull(),
  updateDate: timestamp("update_date").defaultNow().notNull(),
  updateUserId: int("update_user_id").references(() => usuarios.idUsuario).notNull(),
  rowId: bigint("row_id", { mode: "bigint" }),
});
