import {
  mysqlTable,
  int,
  varchar,
  decimal,
  date,
  timestamp,
  bigint,
} from "drizzle-orm/mysql-core";
import { gruposToppings } from "./gruposToppings";
import { usuarios } from "./usuarios";

export const toppings = mysqlTable("toppings", {
  idTopping: int("id_topping").primaryKey().autoincrement(),
  idGrupo: int("id_grupo").references(() => gruposToppings.idGrupo, { onDelete: "cascade" }).notNull(),
  nombre: varchar("nombre", { length: 100 }).notNull(),
  descripcion: varchar("descripcion", { length: 255 }),
  precioExtra: decimal("precio_extra", { precision: 10, scale: 2 }).default("0").notNull(),
  vigenciaHasta: date("vigencia_hasta"),
  createDate: timestamp("create_date").defaultNow().notNull(),
  createUserId: int("create_user_id").references(() => usuarios.idUsuario).notNull(),
  updateDate: timestamp("update_date").defaultNow().notNull(),
  updateUserId: int("update_user_id").references(() => usuarios.idUsuario).notNull(),
  rowId: bigint("row_id", { mode: "bigint" }),
});
