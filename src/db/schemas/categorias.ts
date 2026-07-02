import {
  pgTable,
  serial,
  varchar,
  timestamp,
  integer,
  bigserial,
} from "drizzle-orm/pg-core";
import { usuarios } from "./usuarios";

export const categorias = pgTable("categorias", {
  idCategoria: serial("id_categoria").primaryKey(),

  nombre: varchar("nombre", { length: 100 }).notNull().unique(),

  descripcion: varchar("descripcion", { length: 255 }),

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
