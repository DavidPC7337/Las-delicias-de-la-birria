import {
  pgTable,
  integer,
  boolean,
  timestamp,
  bigserial,
  primaryKey,
} from "drizzle-orm/pg-core";
import { productos } from "./productos";
import { sucursales } from "./sucursales";
import { usuarios } from "./usuarios";

export const productoSucursal = pgTable(
  "producto_sucursal",
  {
    idProducto: integer("id_producto")
      .references(() => productos.idProducto, { onDelete: "cascade" })
      .notNull(),

    idSucursal: integer("id_sucursal")
      .references(() => sucursales.idSucursal, { onDelete: "cascade" })
      .notNull(),

    estaActivo: boolean("esta_activo").default(true),

    createDate: timestamp("create_date").defaultNow().notNull(),

    createUserId: integer("create_user_id")
      .references(() => usuarios.idUsuario)
      .notNull(),

    updateDate: timestamp("update_date").defaultNow().notNull(),

    updateUserId: integer("update_user_id")
      .references(() => usuarios.idUsuario)
      .notNull(),

    rowId: bigserial("row_id", { mode: "bigint" }).notNull(),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.idProducto, table.idSucursal] }),
  }),
);
