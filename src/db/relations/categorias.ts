import { relations } from "drizzle-orm";
import { categorias, productos, usuarios } from "../schemas";

export const categoriasRelaciones = relations(categorias, ({ one, many }) => ({
  createUser: one(usuarios, {
    fields: [categorias.createUserId],
    references: [usuarios.idUsuario],
  }),
  updateUser: one(usuarios, {
    fields: [categorias.updateUserId],
    references: [usuarios.idUsuario],
  }),
  productos: many(productos),
}));
