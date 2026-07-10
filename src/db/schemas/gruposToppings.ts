import {
  pgTable,
  serial,
  varchar,
  integer,
  timestamp,
  bigserial,
} from "drizzle-orm/pg-core";
import { usuarios } from "./usuarios";

export const gruposToppings = pgTable("grupos_toppings", {
  idGrupo: serial("id_grupo").primaryKey(),

  nombre: varchar("nombre", { length: 100 }).notNull(),

  descripcion: varchar("descripcion", { length: 255 }),

  tipoCategoria: varchar("tipo_categoria", { length: 10 }).notNull().default("comida"),

  maxSeleccionados: integer("max_seleccionados").default(0).notNull(),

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
