import {
  pgTable,
  serial,
  varchar,
  numeric,
  date,
  integer,
  timestamp,
  bigserial,
} from "drizzle-orm/pg-core";
import { gruposToppings } from "./gruposToppings";
import { usuarios } from "./usuarios";

export const toppings = pgTable("toppings", {
  idTopping: serial("id_topping").primaryKey(),

  idGrupo: integer("id_grupo")
    .references(() => gruposToppings.idGrupo, { onDelete: "cascade" })
    .notNull(),

  nombre: varchar("nombre", { length: 100 }).notNull(),

  descripcion: varchar("descripcion", { length: 255 }),

  precioExtra: numeric("precio_extra", { precision: 10, scale: 2 })
    .default("0")
    .notNull(),

  vigenciaHasta: date("vigencia_hasta"),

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
