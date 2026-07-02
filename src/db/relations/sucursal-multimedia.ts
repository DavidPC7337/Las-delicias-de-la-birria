import { relations } from "drizzle-orm";
import { sucursalMultimedia, sucursales, usuarios } from "../schemas";

export const sucursalMultimediaRelaciones = relations(sucursalMultimedia, ({ one }) => ({
  sucursal: one(sucursales, {
    fields: [sucursalMultimedia.idSucursal],
    references: [sucursales.idSucursal],
  }),
  createUser: one(usuarios, {
    fields: [sucursalMultimedia.createUserId],
    references: [usuarios.idUsuario],
  }),
  updateUser: one(usuarios, {
    fields: [sucursalMultimedia.updateUserId],
    references: [usuarios.idUsuario],
  }),
}));
