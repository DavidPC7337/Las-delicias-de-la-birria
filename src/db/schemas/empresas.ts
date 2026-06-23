import { usuarios } from "./usuarios";
import {
  bigserial,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  varchar,
  foreignKey,
} from "drizzle-orm/pg-core";

export const empresas = pgTable("empresas", {
  idEmpresa: serial("id_empresa").primaryKey(),

  nombreComercial: varchar("nombre_comercial", { length: 150 }).notNull(),

  razonSocial: varchar("razon_social", { length: 150 }),

  rfc: varchar("rfc", {
    length: 13,
  }),

  whatsapp: varchar("whatsapp", {
    length: 20,
  }).notNull(),

  domicilioFiscal: text("domicilio_fiscal"),

  createDate: timestamp("create_date").defaultNow().notNull(),

  createUserId: integer("create_user_id")
    .references(() => usuarios.idUsuario)
    .notNull(),

  updateDate: timestamp("update_date").defaultNow().notNull(),

  updateUserId: integer("update_user_id")
    .references(() => usuarios.idUsuario)
    .notNull(),

  rowId: bigserial("row_id", {
    mode: "bigint",
  }).notNull(),
});
