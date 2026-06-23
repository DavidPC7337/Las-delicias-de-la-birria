import { relations } from "drizzle-orm";
import { empresas, sucursales, usuarios } from "../schemas";

export const sucursalesRelaciones = relations(sucursales, ({ one, many }) => ({
  createUser: one(usuarios, {
    fields: [sucursales.createUserId],
    references: [usuarios.idUsuario],
  }),
  updateUser: one(usuarios, {
    fields: [sucursales.updateUserId],
    references: [usuarios.idUsuario],
  }),
  empresas: one(empresas, {
    fields: [sucursales.idEmpresa],
    references: [empresas.idEmpresa],
  }),
}));
