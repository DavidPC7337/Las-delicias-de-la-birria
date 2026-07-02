import {
  pgTable,
  integer,
  boolean,
  timestamp,
  bigserial,
  primaryKey,
} from "drizzle-orm/pg-core";
import { toppings } from "./toppings";
import { sucursales } from "./sucursales";
import { usuarios } from "./usuarios";

export const toppingSucursal = pgTable(
  "topping_sucursal",
  {
    idTopping: integer("id_topping")
      .references(() => toppings.idTopping, { onDelete: "cascade" })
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
    pk: primaryKey({ columns: [table.idTopping, table.idSucursal] }),
  }),
);
