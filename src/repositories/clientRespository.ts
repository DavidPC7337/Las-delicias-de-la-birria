import { db } from "../db";
import { clientes } from "../db/schemas";
import { eq } from "drizzle-orm";

export const findAllClients = async () => {
  return await db.select().from(clientes);
};

export const findClientById = async (id: number) => {
  const [client] = await db
    .select()
    .from(clientes)
    .where(eq(clientes.idCliente, id));

  return client;
};

export const findClientByEmail = async (correo: string) => {
  const [client] = await db
    .select()
    .from(clientes)
    .where(eq(clientes.correo, correo));

  return client;
};

export const updateClientStatus = async (
  id: number,
  estaActivo: boolean,
  updateUserId: number,
) => {
  const [client] = await db
    .update(clientes)
    .set({
      estaActivo,
      updateDate: new Date(),
      updateUserId,
    })
    .where(eq(clientes.idCliente, id))
    .returning();

  return client;
};

export const insertClient = async (data: {
  nombre: string;
  apellidoPaterno: string;
  apellidoMaterno?: string;
  telefono: string;
  correo: string;
  passwordHash: string;
  estaActivo: boolean;
  createUserId: number;
  updateUserId: number;
}) => {
  const [client] = await db.insert(clientes).values(data).returning();

  return client;
};
