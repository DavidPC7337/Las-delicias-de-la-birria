import {
  pgTable,
  serial,
  integer,
  boolean,
  timestamp,
  bigserial,
} from "drizzle-orm/pg-core";
import { toppings } from "./toppings";
import { sucursales } from "./sucursales";
import { usuarios } from "./usuarios";

export const toppingSucursal = pgTable("topping_sucursal", {
  idToppingSucursal: serial("id_topping_sucursal").primaryKey(),

  idTopping: integer("id_topping")
    .references(() => toppings.idTopping, { onDelete: "cascade" })
    .notNull(),

  idSucursal: integer("id_sucursal")
    .references(() => sucursales.idSucursal, { onDelete: "cascade" })
    .notNull(),

  disponible: boolean("disponible").default(true).notNull(),

  createDate: timestamp("create_date").defaultNow().notNull(),

  createUserId: integer("create_user_id")
    .references(() => usuarios.idUsuario)
    .notNull(),

  updateDate: timestamp("update_date").defaultNow().notNull(),

  updateUserId: integer("update_user_id")
    .references(() => usuarios.idUsuario)
    .notNull(),

  rowId: bigserial("row_id", { mode: "bigint" }).notNull(),
});
