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
import { success } from "astro:schema";
import { findClientById } from "../repositories/clientRespository";

export const createAddress = async (
  idCliente: number,
  data: z.infer<typeof createAddressSchema>,
  userId: number,
) => {
  const address = await insertAddress({
    idCliente,
    ...data,
    createUserId: userId,
    updateUserId: userId,
  });

  return {
    success: true,
    data: mapAddress(address),
  };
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
