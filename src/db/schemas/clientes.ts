import {
  mysqlTable,
  int,
  varchar,
  boolean,
  timestamp,
  bigint,
} from "drizzle-orm/mysql-core";
import { usuarios } from "./usuarios";

export const clientes = mysqlTable("clientes", {
  idCliente: int("id_cliente").primaryKey().autoincrement(),
  nombre: varchar("nombre", { length: 100 }).notNull(),
  apellidoPaterno: varchar("apellido_paterno", { length: 100 }).notNull(),
  apellidoMaterno: varchar("apellido_materno", { length: 100 }),
  telefono: varchar("telefono", { length: 20 }).notNull(),
  correo: varchar("correo", { length: 255 }).notNull().unique(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  estaActivo: boolean("esta_activo").default(true).notNull(),
  createDate: timestamp("create_date").defaultNow().notNull(),
  createUserId: int("create_user_id").references(() => usuarios.idUsuario).notNull(),
  updateDate: timestamp("update_date").defaultNow().notNull(),
  updateUserId: int("update_user_id").references(() => usuarios.idUsuario).notNull(),
  rowId: bigint("row_id", { mode: "bigint" }),
});
