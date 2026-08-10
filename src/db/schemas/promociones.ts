import {
  mysqlTable,
  int,
  varchar,
  text,
  decimal,
  timestamp,
  bigint,
} from "drizzle-orm/mysql-core";
import { usuarios } from "./usuarios";

export const promociones = mysqlTable("promociones", {
  idPromocion: int("id_promocion").primaryKey().autoincrement(),
  nombre: varchar("nombre", { length: 200 }).notNull(),
  descripcion: text("descripcion"),
  tipoDescuento: varchar("tipo_descuento", { length: 50 }).notNull(),
  valorDescuento: decimal("valor_descuento", { precision: 10, scale: 2 }).notNull(),
  vigenciaInicio: timestamp("vigencia_inicio"),
  vigenciaFin: timestamp("vigencia_fin"),
  createDate: timestamp("create_date").defaultNow().notNull(),
  createUserId: int("create_user_id").references(() => usuarios.idUsuario).notNull(),
  updateDate: timestamp("update_date").defaultNow().notNull(),
  updateUserId: int("update_user_id").references(() => usuarios.idUsuario).notNull(),
  rowId: bigint("row_id", { mode: "bigint" }),
});
