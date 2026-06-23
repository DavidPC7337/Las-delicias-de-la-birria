import {
  pgTable,
  bigint,
  varchar,
  boolean,
  timestamp,
  integer,
  bigserial,
  foreignKey,
} from "drizzle-orm/pg-core";

export const usuarios = pgTable(
  "usuarios",
  {
    idUsuario: bigserial("id_usuario", { mode: "number" }).primaryKey(),
    nombre: varchar({ length: 100 }).notNull(),
    correo: varchar("corrreo", { length: 255 }).notNull().unique(),
    passwordHash: varchar({ length: 255 }).notNull(),
    rol: varchar({ length: 30 }).notNull(),
    estaActivo: boolean("esta_activo").default(true),
    createDate: timestamp("create_date").defaultNow().notNull(),
    createUserId: bigint("create_user_id", { mode: "number" }),
    updateDate: timestamp("update_date").defaultNow().notNull(),
    updateUserId: integer("update_user_id"),
    rowId: bigserial("row_id", { mode: "bigint" }).notNull(),
  },
  (table) => {
    return {
      createUserIdFk: foreignKey({
        columns: [table.createUserId],
        foreignColumns: [table.idUsuario],
        name: "usuarios_create_user_id_fk",
      }),
      updateUserIdFk: foreignKey({
        columns: [table.updateUserId],
        foreignColumns: [table.idUsuario],
        name: "update_user_id_fk",
      }),
    };
  },
);
