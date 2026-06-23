import {
  pgTable,
  serial,
  varchar,
  text,
  boolean,
  timestamp,
  integer,
  bigserial,
} from "drizzle-orm/pg-core";

import { clientes } from "./clientes";
import { usuarios } from "./usuarios";

export const direccionesClientes = pgTable("direcciones_clientes", {
  idDireccion: serial("id_direccion").primaryKey(),

  idCliente: integer("id_cliente")
    .references(() => clientes.idCliente, {
      onDelete: "cascade",
    })
    .notNull(),

  aliasDireccion: varchar("alias_direccion", {
    length: 50,
  }),

  calle: varchar("calle", {
    length: 150,
  }).notNull(),

  numeroExterior: varchar("numero_exterior", {
    length: 20,
  }).notNull(),

  numeroInterior: varchar("numero_interior", {
    length: 20,
  }),

  colonia: varchar("colonia", {
    length: 100,
  }).notNull(),

  codigoPostal: varchar("codigo_postal", {
    length: 10,
  }).notNull(),

  referencias: text("referencias"),

  urlMaps: text("url_maps"),

  esPrincipal: boolean("es_principal").default(false).notNull(),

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
