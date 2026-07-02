import { relations } from "drizzle-orm";
import { toppings, gruposToppings, usuarios } from "../schemas";

export const toppingsRelaciones = relations(toppings, ({ one }) => ({
  grupo: one(gruposToppings, {
    fields: [toppings.idGrupo],
    references: [gruposToppings.idGrupo],
  }),
  createUser: one(usuarios, {
    fields: [toppings.createUserId],
    references: [usuarios.idUsuario],
  }),
  updateUser: one(usuarios, {
    fields: [toppings.updateUserId],
    references: [usuarios.idUsuario],
  }),
}));
