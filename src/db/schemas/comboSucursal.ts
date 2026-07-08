import {
  pgTable,
  serial,
  integer,
  boolean,
  timestamp,
  bigserial,
} from "drizzle-orm/pg-core";
import { combos } from "./combos";
import { sucursales } from "./sucursales";
import { usuarios } from "./usuarios";

export const comboSucursal = pgTable("combo_sucursal", {
  idComboSucursal: serial("id_combo_sucursal").primaryKey(),

  idCombo: integer("id_combo")
    .references(() => combos.idCombo, { onDelete: "cascade" })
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
