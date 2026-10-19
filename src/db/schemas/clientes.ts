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
  // Apodo opcional; si es null se muestra `nombre`.
  nombreVisible: varchar("nombre_visible", { length: 60 }),
  fotoUrl: varchar("foto_url", { length: 500 }),
  // Necesario para borrar la foto anterior de Cloudinary al reemplazarla.
  fotoPublicId: varchar("foto_public_id", { length: 255 }),
  preferencias: varchar("preferencias", { length: 200 }),
  estaActivo: boolean("esta_activo").default(true).notNull(),
  createDate: timestamp("create_date").defaultNow().notNull(),
  createUserId: int("create_user_id").references(() => usuarios.idUsuario).notNull(),
  updateDate: timestamp("update_date").defaultNow().notNull(),
  updateUserId: int("update_user_id").references(() => usuarios.idUsuario).notNull(),
  rowId: bigint("row_id", { mode: "bigint" }),
});
