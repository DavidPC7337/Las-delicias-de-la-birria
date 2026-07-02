import {
  pgTable,
  serial,
  integer,
  varchar,
  timestamp,
  bigserial,
} from "drizzle-orm/pg-core";
import { sucursales } from "./sucursales";
import { usuarios } from "./usuarios";

export const mesas = pgTable("mesas", {
  idMesa: serial("id_mesa").primaryKey(),

  idSucursal: integer("id_sucursal")
    .references(() => sucursales.idSucursal, { onDelete: "cascade" })
    .notNull(),

  numeroMesa: integer("numero_mesa").notNull(),

  capacidad: integer("capacidad").default(4).notNull(),

  estado: varchar("estado", { length: 30 }).default("Libre").notNull(),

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
