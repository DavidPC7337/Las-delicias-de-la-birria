import { relations } from "drizzle-orm";

import { usuarios } from "../schemas/usuarios";

export const usuariosRelaciones = relations(usuarios, ({ one, many }) => ({
  createUser: one(usuarios, {
    fields: [usuarios.createUserId],
    references: [usuarios.idUsuario],
    relationName: "usuario_creador",
  }),

  updateUser: one(usuarios, {
    fields: [usuarios.updateUserId],
    references: [usuarios.idUsuario],
    relationName: "usuario_actualizador",
  }),

  usuariosCreados: many(usuarios, {
    relationName: "usuario_creador",
  }),

  usuariosActualizados: many(usuarios, {
    relationName: "usuario_actualizador",
  }),
}));
