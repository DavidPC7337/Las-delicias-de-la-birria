import {
  pgTable,
  serial,
  varchar,
  boolean,
  timestamp,
  integer,
  bigserial,
} from "drizzle-orm/pg-core";

import { usuarios } from "./usuarios";

export const clientes = pgTable("clientes", {
  idCliente: serial("id_cliente").primaryKey(),

  nombre: varchar("nombre", {
    length: 100,
  }).notNull(),

  apellidoPaterno: varchar("apellido_paterno", {
    length: 100,
  }).notNull(),

  apellidoMaterno: varchar("apellido_materno", {
    length: 100,
  }),

  telefono: varchar("telefono", {
    length: 20,
  }).notNull(),

  correo: varchar("correo", {
    length: 255,
  })
    .notNull()
    .unique(),

  passwordHash: varchar("password_hash", {
    length: 255,
  }).notNull(),

  estaActivo: boolean("esta_activo").default(true).notNull(),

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
