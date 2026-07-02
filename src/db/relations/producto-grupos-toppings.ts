import { relations } from "drizzle-orm";
import { productoGruposToppings, productos, gruposToppings, usuarios } from "../schemas";

export const productoGruposToppingsRelaciones = relations(productoGruposToppings, ({ one }) => ({
  producto: one(productos, {
    fields: [productoGruposToppings.idProducto],
    references: [productos.idProducto],
  }),
  grupo: one(gruposToppings, {
    fields: [productoGruposToppings.idGrupo],
    references: [gruposToppings.idGrupo],
  }),
  createUser: one(usuarios, {
    fields: [productoGruposToppings.createUserId],
    references: [usuarios.idUsuario],
  }),
  updateUser: one(usuarios, {
    fields: [productoGruposToppings.updateUserId],
    references: [usuarios.idUsuario],
  }),
}));
