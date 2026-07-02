import {
  pgTable,
  integer,
  primaryKey,
  timestamp,
  bigserial,
} from "drizzle-orm/pg-core";
import { productos } from "./productos";
import { gruposToppings } from "./gruposToppings";
import { usuarios } from "./usuarios";

export const productoGruposToppings = pgTable(
  "producto_grupos_toppings",
  {
    idProducto: integer("id_producto")
      .references(() => productos.idProducto, { onDelete: "cascade" })
      .notNull(),

    idGrupo: integer("id_grupo")
      .references(() => gruposToppings.idGrupo, { onDelete: "cascade" })
      .notNull(),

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
    pk: primaryKey({ columns: [table.idProducto, table.idGrupo] }),
  }),
);
