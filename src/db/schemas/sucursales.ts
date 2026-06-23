import {
  pgTable,
  serial,
  integer,
  varchar,
  text,
  boolean,
  timestamp,
  bigserial,
  foreignKey,
} from "drizzle-orm/pg-core";
import { usuarios } from "./usuarios";
import { empresas } from "./empresas";

export const sucursales = pgTable("sucursal", {
  idSucursal: serial("id_sucursal").primaryKey(),

  idEmpresa: integer("id_empresa")
    .references(() => empresas.idEmpresa, {
      onDelete: "cascade",
    })
    .notNull(),

  nombre: varchar("nombre", {
    length: 100,
  }).notNull(),

  whatsapp: varchar("whatsapp", {
    length: 15,
  }).notNull(),

  calle: varchar("calle", {
    length: 150,
  }).notNull(),

  colonia: varchar("colonia", {
    length: 100,
  }).notNull(),

  codigoPostal: varchar("codigo_postal", {
    length: 10,
  }).notNull(),

  urlMaps: text("url_maps"),

  estaActiva: boolean("esta_activa").default(true).notNull(),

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
