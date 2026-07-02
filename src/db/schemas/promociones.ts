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
import { usuarios } from "./usuarios";

export const promociones = pgTable("promociones", {
  idPromocion: serial("id_promocion").primaryKey(),

  nombre: varchar("nombre", { length: 200 }).notNull(),

  descripcion: text("descripcion"),

  tipoDescuento: varchar("tipo_descuento", { length: 50 }).notNull(),

  valorDescuento: numeric("valor_descuento", { precision: 10, scale: 2 }).notNull(),

  vigenciaInicio: timestamp("vigencia_inicio").notNull(),

  vigenciaFin: timestamp("vigencia_fin").notNull(),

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
