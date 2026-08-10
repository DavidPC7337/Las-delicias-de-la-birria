import {
  mysqlTable,
  bigint,
  varchar,
  boolean,
  timestamp,
  int,
} from "drizzle-orm/mysql-core";

export const usuarios = mysqlTable("usuarios", {
  idUsuario: bigint("id_usuario", { mode: "number" }).primaryKey().autoincrement(),
  nombre: varchar({ length: 100 }).notNull(),
  correo: varchar("correo", { length: 255 }).notNull().unique(),
  passwordHash: varchar({ length: 255 }).notNull(),
  rol: varchar({ length: 30 }).notNull(),
  estaActivo: boolean("esta_activo").default(true),
  debeCambiarContrasena: boolean("debe_cambiar_contrasena").notNull().default(false),
  createDate: timestamp("create_date").defaultNow().notNull(),
  createUserId: bigint("create_user_id", { mode: "number" }),
  updateDate: timestamp("update_date").defaultNow().notNull(),
  updateUserId: int("update_user_id"),
  rowId: bigint("row_id", { mode: "bigint" }),
});
