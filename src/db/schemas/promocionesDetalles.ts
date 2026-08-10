import {
  mysqlTable,
  int,
  varchar,
  timestamp,
  bigint,
} from "drizzle-orm/mysql-core";
import { promociones } from "./promociones";
import { productos } from "./productos";
import { combos } from "./combos";
import { usuarios } from "./usuarios";

export const promocionesDetalles = mysqlTable("promociones_detalles", {
  idPromocionDetalle: int("id_promocion_detalle").primaryKey().autoincrement(),
  idPromocion: int("id_promocion").references(() => promociones.idPromocion, { onDelete: "cascade" }).notNull(),
  idProducto: int("id_producto").references(() => productos.idProducto, { onDelete: "set null" }),
  idCombo: int("id_combo").references(() => combos.idCombo, { onDelete: "set null" }),
  cantidad: int("cantidad").default(1).notNull(),
  createDate: timestamp("create_date").defaultNow().notNull(),
  createUserId: int("create_user_id").references(() => usuarios.idUsuario).notNull(),
  updateDate: timestamp("update_date").defaultNow().notNull(),
  updateUserId: int("update_user_id").references(() => usuarios.idUsuario).notNull(),
  rowId: bigint("row_id", { mode: "bigint" }),
});
