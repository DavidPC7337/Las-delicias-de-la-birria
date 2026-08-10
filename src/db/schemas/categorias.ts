import {
  mysqlTable,
  int,
  varchar,
  timestamp,
  bigint,
} from "drizzle-orm/mysql-core";
import { usuarios } from "./usuarios";

export const categorias = mysqlTable("categorias", {
  idCategoria: int("id_categoria").primaryKey().autoincrement(),
  nombre: varchar("nombre", { length: 100 }).notNull().unique(),
  descripcion: varchar("descripcion", { length: 255 }),
  tipoCategoria: varchar("tipo_categoria", { length: 10 }).notNull().default("comida"),
  createDate: timestamp("create_date").defaultNow().notNull(),
  createUserId: int("create_user_id").references(() => usuarios.idUsuario).notNull(),
  updateDate: timestamp("update_date").defaultNow().notNull(),
  updateUserId: int("update_user_id").references(() => usuarios.idUsuario).notNull(),
  rowId: bigint("row_id", { mode: "bigint" }),
});
