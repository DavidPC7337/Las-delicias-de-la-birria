import {
  findAddressesByClientId,
  findClientAddress,
  insertAddressForClient,
  updateAddressForClient,
  setPrincipalForClient,
  deleteAddressForClient,
} from "../repositories/addressRepository";
import { mapAddress } from "../mappers/address.mapper";
import type { z } from "zod";
import {
  MAX_DIRECCIONES_POR_CLIENTE,
  type createAddressSchema,
  type updateAddressSchema,
} from "../schemas/addressSchema";
import { findClientById } from "../repositories/clientRespository";
import { logger } from "./loggerService";

// La columna es NOT NULL; sin número se guarda como "sin número".
const SIN_NUMERO = "S/N";

export const getAllAddresses = async (clientId: number) => {
  const client = await findClientById(clientId);
  if (!client) return { success: false as const, error: "CLIENT_NOT_FOUND" };

  const addresses = await findAddressesByClientId(clientId);
  return { success: true as const, data: addresses.map(mapAddress) };
};

export const createAddress = async (
  idCliente: number,
  data: z.infer<typeof createAddressSchema>,
  auditUserId: number,
) => {
  const result = await insertAddressForClient(
    idCliente,
    { ...data, numeroExterior: data.numeroExterior || SIN_NUMERO },
    auditUserId,
    MAX_DIRECCIONES_POR_CLIENTE,
  );

  if (!result.ok) {
    logger.warn("Límite de direcciones alcanzado", { idCliente });
    return { success: false as const, error: result.reason };
  }

  const address = await findClientAddress(idCliente, result.idDireccion);
  return { success: true as const, data: mapAddress(address!) };
};

export const updateAddress = async (
  idCliente: number,
  idDireccion: number,
  data: z.infer<typeof updateAddressSchema>,
  auditUserId: number,
) => {
  const { numeroExterior, ...rest } = data;
  const updated = await updateAddressForClient(
    idCliente,
    idDireccion,
    {
      ...rest,
      ...(numeroExterior !== undefined && { numeroExterior: numeroExterior || SIN_NUMERO }),
    },
    auditUserId,
  );
  if (!updated) return { success: false as const, error: "ADDRESS_NOT_FOUND" };

  const address = await findClientAddress(idCliente, idDireccion);
  return { success: true as const, data: mapAddress(address!) };
};

export const changePrincipalAddress = async (clientId: number, addressId: number, auditUserId = 1) => {
  const ok = await setPrincipalForClient(clientId, addressId, auditUserId);
  return ok
    ? { success: true as const }
    : { success: false as const, error: "ADDRESS_NOT_FOUND" };
};

export const deleteAddress = async (clientId: number, addressId: number) => {
  const ok = await deleteAddressForClient(clientId, addressId);
  if (ok) logger.info("Dirección eliminada", { clientId, addressId });
  return ok
    ? { success: true as const }
    : { success: false as const, error: "ADDRESS_NOT_FOUND" };
};
