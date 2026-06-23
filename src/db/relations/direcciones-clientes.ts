import { relations } from "drizzle-orm";

import { clientes } from "../schemas/clientes";
import { direccionesClientes } from "../schemas/direccionesClientes";
import { usuarios } from "../schemas/usuarios";

export const direccionesClientesRelaciones = relations(
  direccionesClientes,
  ({ one, many }) => ({
    createUser: one(usuarios, {
      fields: [direccionesClientes.createUserId],
      references: [usuarios.idUsuario],
    }),
    updateUser: one(usuarios, {
      fields: [direccionesClientes.updateUserId],
      references: [usuarios.idUsuario],
    }),
    clientes: one(clientes, {
      fields: [direccionesClientes.idCliente],
      references: [clientes.idCliente],
    }),
  }),
);
