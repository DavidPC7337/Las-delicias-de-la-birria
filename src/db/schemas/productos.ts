import {
  pgTable,
  serial,
  varchar,
  text,
  numeric,
  timestamp,
  date,
  integer,
  bigserial,
} from "drizzle-orm/pg-core";
import { categorias } from "./categorias";
import { usuarios } from "./usuarios";

export const productos = pgTable("productos", {
  idProducto: serial("id_producto").primaryKey(),

  idCategoria: integer("id_categoria")
    .references(() => categorias.idCategoria)
    .notNull(),

  nombre: varchar("nombre", { length: 100 }).notNull(),

  descripcion: text("descripcion"),

  gramaje: varchar("gramaje", { length: 50 }),

  precio: numeric("precio", { precision: 10, scale: 2 }).notNull(),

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
