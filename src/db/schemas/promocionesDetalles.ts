import {
  pgTable,
  serial,
  integer,
  timestamp,
  bigserial,
} from "drizzle-orm/pg-core";
import { promociones } from "./promociones";
import { productos } from "./productos";
import { combos } from "./combos";
import { usuarios } from "./usuarios";

export const promocionesDetalles = pgTable("promociones_detalles", {
  idPromocionDetalle: serial("id_promocion_detalle").primaryKey(),

  idPromocion: integer("id_promocion")
    .references(() => promociones.idPromocion, { onDelete: "cascade" })
    .notNull(),

  idProducto: integer("id_producto")
    .references(() => productos.idProducto, { onDelete: "set null" }),

  idCombo: integer("id_combo")
    .references(() => combos.idCombo, { onDelete: "set null" }),

  cantidad: integer("cantidad").default(1).notNull(),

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
