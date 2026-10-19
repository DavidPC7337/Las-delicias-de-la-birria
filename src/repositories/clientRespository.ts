import { db } from "../db";
import { clientes } from "../db/schemas";
import { eq } from "drizzle-orm";

export const findAllClients = async () => {
  return db.select().from(clientes);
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
  await db
    .update(clientes)
    .set({
      estaActivo,
      updateDate: new Date(),
      updateUserId,
    })
    .where(eq(clientes.idCliente, id));

  const [client] = await db
    .select()
    .from(clientes)
    .where(eq(clientes.idCliente, id));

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
  const [result] = await db.insert(clientes).values(data).$returningId();
  const [client] = await db.select().from(clientes).where(eq(clientes.idCliente, result.idCliente));
  return client;
};

export const updateClientPassword = async (
  id: number,
  passwordHash: string,
) => {
  await db
    .update(clientes)
    .set({
      passwordHash,
      updateDate: new Date(),
    })
    .where(eq(clientes.idCliente, id));
};

export const updateClientProfile = async (
  idCliente: number,
  data: {
    nombreVisible?: string | null;
    telefono?: string;
    preferencias?: string | null;
    fotoUrl?: string | null;
    fotoPublicId?: string | null;
  },
) => {
  await db
    .update(clientes)
    .set({ ...data, updateDate: new Date() })
    .where(eq(clientes.idCliente, idCliente));

  return findClientById(idCliente);
};
