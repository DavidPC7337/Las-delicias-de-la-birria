import { relations } from "drizzle-orm";
import { productos, categorias, usuarios, productoMultimedia, productoGruposToppings } from "../schemas";

export const productosRelaciones = relations(productos, ({ one, many }) => ({
  categoria: one(categorias, {
    fields: [productos.idCategoria],
    references: [categorias.idCategoria],
  }),
  multimedia: many(productoMultimedia),
  gruposToppings: many(productoGruposToppings),
  createUser: one(usuarios, {
    fields: [productos.createUserId],
    references: [usuarios.idUsuario],
  }),
  updateUser: one(usuarios, {
    fields: [productos.updateUserId],
    references: [usuarios.idUsuario],
  }),
}));
