import { relations } from "drizzle-orm";
import { empresas, sucursales, usuarios } from "../schemas";

export const empresasRelaciones = relations(empresas, ({ one, many }) => ({
  createUser: one(usuarios, {
    fields: [empresas.createUserId],
    references: [usuarios.idUsuario],
  }),
  updateUser: one(usuarios, {
    fields: [empresas.updateUserId],
    references: [usuarios.idUsuario],
  }),
  sucursales: many(sucursales),
}));
