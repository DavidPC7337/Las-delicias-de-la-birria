import {
  insertAddress,
  deleteAddressById,
  findAddressById,
  findAddressesByClientId,
  removePrincipalAddress,
  setPrincipalAddress,
} from "../repositories/addressRepository";
import { mapAddress } from "../mappers/address.mapper";
import type { z } from "zod";
import type { createAddressSchema } from "../schemas/addressSchema";
import { findClientById } from "../repositories/clientRespository";

export const createAddress = async (
  idCliente: number,
  data: z.infer<typeof createAddressSchema>,
  userId: number,
) => {
  try {
    const client = await findClientById(idCliente);

    if (!client) {
      return {
        success: false,
        error: "CLIENT_NOT_FOUND",
      };
    }

    if (data.esPrincipal) {
      await removePrincipalAddress(idCliente);
    }

    const address = await insertAddress({
      idCliente,
      ...data,
      // La columna es NOT NULL; sin número se guarda como "sin número".
      numeroExterior: data.numeroExterior || "S/N",
      createUserId: userId,
      updateUserId: userId,
    });

    return {
      success: true,
      data: mapAddress(address),
    };
  } catch (error) {
    console.error("Error al crear la dirección:", error);
    return {
      success: false,
      error: "ADDRESS_CREATE_FAILED",
    };
  }
};

export const deleteAddress = async (clientId: number, addressId: number) => {
  const address = await findAddressById(addressId);

  if (!address) {
    return { success: false, error: "ADDRESS_NOT_FOUND" };
  }

  if (address.idCliente !== clientId) {
    return { success: false, error: "FORBIDDEN" };
  }

  await deleteAddressById(addressId);

  return { success: true };
};

export const getAllAddresses = async (clientId: number) => {
  const client = await findClientById(clientId);

  if (!client) {
    return {
      success: false,
      error: "CLIENT_NOT_FOUND",
    };
  }

  const addresses = await findAddressesByClientId(clientId);

  return {
    success: true,
    data: addresses.map(mapAddress),
  };
};

export const changePrincipalAddress = async (
  clientId: number,
  addressId: number,
) => {
  const address = await findAddressById(addressId);

  if (!address) {
    return {
      success: false,
      error: "ADDRESS_NOT_FOUND",
    };
  }

  if (address.idCliente !== clientId) {
    return {
      success: false,
      error: "ADDRESS_FORBIDDEN",
    };
  }

  if (address.esPrincipal) {
    return {
      success: true,
      data: address,
    };
  }

  await removePrincipalAddress(clientId);
  await setPrincipalAddress(addressId);

  return {
    success: true,
  };
};
