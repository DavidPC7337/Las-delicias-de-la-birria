import { relations } from "drizzle-orm";
import { reportes, clientes, ordenes, usuarios } from "../schemas";

export const reportesRelaciones = relations(reportes, ({ one }) => ({
  cliente: one(clientes, {
    fields: [reportes.idCliente],
    references: [clientes.idCliente],
  }),
  orden: one(ordenes, {
    fields: [reportes.idOrden],
    references: [ordenes.idOrden],
  }),
  updateUser: one(usuarios, {
    fields: [reportes.updateUserId],
    references: [usuarios.idUsuario],
  }),
}));
