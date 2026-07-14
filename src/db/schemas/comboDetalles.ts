import {
  pgTable,
  serial,
  varchar,
  text,
  numeric,
  timestamp,
  integer,
  bigserial,
} from "drizzle-orm/pg-core";
import { combos } from "./combos";
import { productos } from "./productos";
import { usuarios } from "./usuarios";

export const comboDetalles = pgTable("combo_detalles", {
  idComboDetalle: serial("id_combo_detalle").primaryKey(),

  idCombo: integer("id_combo")
    .references(() => combos.idCombo, { onDelete: "cascade" })
    .notNull(),

  idProducto: integer("id_producto")
    .references(() => productos.idProducto, { onDelete: "cascade" })
    .notNull(),

  cantidad: integer("cantidad").notNull().default(1),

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
