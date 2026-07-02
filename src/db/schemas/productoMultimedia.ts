import {
  pgTable,
  bigserial,
  varchar,
  text,
  boolean,
  timestamp,
  integer,
} from "drizzle-orm/pg-core";
import { productos } from "./productos";
import { usuarios } from "./usuarios";

export const productoMultimedia = pgTable("producto_multimedia", {
  idProductoMultimedia: bigserial("id_producto_multimedia", { mode: "number" }).primaryKey(),

  idProducto: integer("id_producto")
    .references(() => productos.idProducto, { onDelete: "cascade" })
    .notNull(),

  nombre: varchar("nombre", { length: 150 }).notNull(),

  descripcion: text("descripcion"),

  tipoArchivo: varchar("tipo_archivo", { length: 20 }).notNull(),

  urlRecurso: text("url_recurso").notNull(),

  altText: varchar("alt_text", { length: 255 }),

  esPrincipal: boolean("es_principal").default(false),

  createDate: timestamp("create_date").defaultNow().notNull(),

  createUserId: integer("create_user_id")
    .references(() => usuarios.idUsuario)
    .notNull(),

  updateDate: timestamp("update_date").defaultNow().notNull(),

  updateUserId: integer("update_user_id")
    .references(() => usuarios.idUsuario)
    .notNull(),

  rowId: bigserial("row_id", { mode: "number" }).notNull(),
});
