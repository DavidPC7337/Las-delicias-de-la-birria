import { relations } from "drizzle-orm";
import { gruposToppings, toppings, productoGruposToppings, usuarios } from "../schemas";

export const gruposToppingsRelaciones = relations(gruposToppings, ({ one, many }) => ({
  toppings: many(toppings),
  productos: many(productoGruposToppings),
  createUser: one(usuarios, {
    fields: [gruposToppings.createUserId],
    references: [usuarios.idUsuario],
  }),
  updateUser: one(usuarios, {
    fields: [gruposToppings.updateUserId],
    references: [usuarios.idUsuario],
  }),
}));
