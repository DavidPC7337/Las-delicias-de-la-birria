import { relations } from "drizzle-orm";

import { clientes } from "../schemas/clientes";
import { direccionesClientes } from "../schemas/direccionesClientes";
import { usuarios } from "../schemas/usuarios";

export const clientesRelaciones = relations(clientes, ({ one, many }) => ({
  createUser: one(usuarios, {
    fields: [clientes.createUserId],
    references: [usuarios.idUsuario],
  }),
  updateUser: one(usuarios, {
    fields: [clientes.updateUserId],
    references: [usuarios.idUsuario],
  }),
  direcciones: many(direccionesClientes),
}));
