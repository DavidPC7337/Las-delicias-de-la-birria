import { insertAddress, deleteAddressById, findAddressById } from "../repositories/addressRepository";
import { mapAddress } from "../mappers/address.mapper";
import type { z } from "zod";
import type { createAddressSchema } from "../schemas/addressSchema";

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

export const deleteAddress = async (idDireccion: number, clientId: number) => {
  const address = await findAddressById(idDireccion);

  if (!address) {
    return { success: false, error: "ADDRESS_NOT_FOUND" };
  }

  if (address.idCliente !== clientId) {
    return { success: false, error: "FORBIDDEN" };
  }

  await deleteAddressById(idDireccion);

  return { success: true, data: mapAddress(address) };
};
