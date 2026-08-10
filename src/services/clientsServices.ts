import bcrypt from "bcrypt";
import {
  findAllClients,
  findClientById,
  updateClientStatus,
  updateClientPassword,
  insertClient,
} from "../repositories/clientRespository";
import type { CreateClient } from "../types/clientTypes";

export const getClients = async () => {
  return findAllClients();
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

export const updatePasswordForClient = async (
  id: number,
  data: {
    passwordActual: string;
    passwordNueva: string;
    confirmPassword: string;
  },
) => {
  const client = await findClientById(id);

  if (!client) {
    return { success: false as const, error: "CLIENT_NOT_FOUND" };
  }

  const isValid = await bcrypt.compare(data.passwordActual, client.passwordHash);
  if (!isValid) {
    return { success: false as const, error: "INVALID_PASSWORD" };
  }

  const newHash = await bcrypt.hash(data.passwordNueva, 10);
  await updateClientPassword(id, newHash);
  return { success: true as const };
};
