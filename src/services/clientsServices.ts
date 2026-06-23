import { db } from "../db";
import { clientes } from "../db/schemas";
import type { CreateClient } from "../types/clientTypes";

export const getClients = async () => {
  const clients = db.select().from(clientes);
  return clients;
};

export const createClient = async (data: CreateClient, userId: number) => {
  const [client] = await db
    .insert(clientes)
    .values({
      nombre: data.nombre,
      apellidoPaterno: data.apellidoPaterno,
      apellidoMaterno: data.apellidoMaterno,
      telefono: data.telefono,
      correoElectronico: data.correoElectronico,
      estaActivo: data.estaActivo,
      createUserId: userId,
      updateUserId: userId,
    })
    .returning();

  return client;
};
