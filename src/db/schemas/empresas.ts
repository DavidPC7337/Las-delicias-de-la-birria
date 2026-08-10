import {
  mysqlTable,
  int,
  varchar,
  text,
  timestamp,
  bigint,
} from "drizzle-orm/mysql-core";
import { usuarios } from "./usuarios";

export const empresas = mysqlTable("empresas", {
  idEmpresa: int("id_empresa").primaryKey().autoincrement(),
  nombreComercial: varchar("nombre_comercial", { length: 150 }).notNull(),
  razonSocial: varchar("razon_social", { length: 150 }),
  rfc: varchar("rfc", { length: 13 }),
  whatsapp: varchar("whatsapp", { length: 20 }).notNull(),
  domicilioFiscal: text("domicilio_fiscal"),
  createDate: timestamp("create_date").defaultNow().notNull(),
  createUserId: int("create_user_id").references(() => usuarios.idUsuario).notNull(),
  updateDate: timestamp("update_date").defaultNow().notNull(),
  updateUserId: int("update_user_id").references(() => usuarios.idUsuario).notNull(),
  rowId: bigint("row_id", { mode: "bigint" }),
});
