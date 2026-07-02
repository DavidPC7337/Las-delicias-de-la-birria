import {
  pgTable,
  serial,
  integer,
  timestamp,
  bigserial,
} from "drizzle-orm/pg-core";
import { promociones } from "./promociones";
import { sucursales } from "./sucursales";
import { usuarios } from "./usuarios";

export const promocionSucursal = pgTable("promocion_sucursal", {
  idPromocionSucursal: serial("id_promocion_sucursal").primaryKey(),

  idPromocion: integer("id_promocion")
    .references(() => promociones.idPromocion, { onDelete: "cascade" })
    .notNull(),

  idSucursal: integer("id_sucursal")
    .references(() => sucursales.idSucursal, { onDelete: "cascade" })
    .notNull(),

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
