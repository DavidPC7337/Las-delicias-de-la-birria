import bcrypt from "bcrypt";
import {
  findAllClients,
  insertClient,
} from "../repositories/clientRespository";
import type { CreateClient } from "../types/clientTypes";
import { direccionesClientes } from "../db/schemas";

export const getClients = async () => {
  return await findAllClients();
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
