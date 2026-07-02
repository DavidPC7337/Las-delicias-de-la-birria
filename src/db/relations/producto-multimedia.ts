import { relations } from "drizzle-orm";
import { productoMultimedia, productos, usuarios } from "../schemas";

export const productoMultimediaRelaciones = relations(productoMultimedia, ({ one }) => ({
  producto: one(productos, {
    fields: [productoMultimedia.idProducto],
    references: [productos.idProducto],
  }),
  createUser: one(usuarios, {
    fields: [productoMultimedia.createUserId],
    references: [usuarios.idUsuario],
  }),
  updateUser: one(usuarios, {
    fields: [productoMultimedia.updateUserId],
    references: [usuarios.idUsuario],
  }),
}));
