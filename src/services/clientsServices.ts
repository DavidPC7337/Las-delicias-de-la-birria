import bcrypt from "bcrypt";
import {
  findAllClients,
  findClientById,
  updateClientStatus,
  insertClient,
} from "../repositories/clientRespository";
import type { CreateClient } from "../types/clientTypes";
import { direccionesClientes } from "../db/schemas";

export const getClients = async () => {
  return await findAllClients();
};

export const updateClientStatusService = async (
  id: number,
  estaActivo: boolean,
  userId: number,
) => {
  const existing = await findClientById(id);
  if (!existing) {
    return { success: false as const, error: "CLIENT_NOT_FOUND" };
  }

  const client = await updateClientStatus(id, estaActivo, userId);
  return { success: true as const, data: client };
};

export const createClient = async (data: CreateClient, userId: number) => {
  const passwordHash = await bcrypt.hash(data.password, 10);

  const clientData = {
    nombre: data.nombre,
    apellidoPaterno: data.apellidoPaterno,
    apellidoMaterno: data.apellidoMaterno,
    telefono: data.telefono,
    correo: data.correo,
    passwordHash,
    estaActivo: data.estaActivo ?? true,
    createUserId: userId,
    updateUserId: userId,
  };

  const client = await insertClient(clientData);

  return client;
};
