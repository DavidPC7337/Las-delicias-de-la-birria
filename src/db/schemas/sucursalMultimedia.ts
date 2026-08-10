import {
  mysqlTable,
  int,
  varchar,
  text,
  boolean,
  timestamp,
  bigint,
} from "drizzle-orm/mysql-core";
import { sucursales } from "./sucursales";
import { usuarios } from "./usuarios";

export const sucursalMultimedia = mysqlTable("sucursal_multimedia", {
  idSucursalMultimedia: bigint("id_sucursal_multimedia", { mode: "number" }).primaryKey().autoincrement(),
  idSucursal: int("id_sucursal").references(() => sucursales.idSucursal, { onDelete: "cascade" }).notNull(),
  nombre: varchar("nombre", { length: 150 }).notNull(),
  descripcion: text("descripcion"),
  tipoArchivo: varchar("tipo_archivo", { length: 20 }).notNull(),
  urlRecurso: text("url_recurso").notNull(),
  altText: varchar("alt_text", { length: 255 }),
  esPrincipal: boolean("es_principal").default(false),
  createDate: timestamp("create_date").defaultNow().notNull(),
  createUserId: int("create_user_id").references(() => usuarios.idUsuario).notNull(),
  updateDate: timestamp("update_date").defaultNow().notNull(),
  updateUserId: int("update_user_id").references(() => usuarios.idUsuario).notNull(),
  rowId: bigint("row_id", { mode: "bigint" }),
});
