import { db } from "../db";
import { direccionesClientes } from "../db/schemas";
import { eq } from "drizzle-orm";

export const findAddressesByClientId = async (idCliente: number) => {
  const addresses = await db
    .select()
    .from(direccionesClientes)
    .where(eq(direccionesClientes.idCliente, idCliente));

  return addresses;
};

export const insertAddress = async (data: {
  idCliente: number;
  aliasDireccion?: string;
  calle: string;
  numeroExterior: string;
  numeroInterior?: string;
  colonia: string;
  codigoPostal: string;
  referencias?: string;
  urlMaps?: string;
  esPrincipal: boolean;
  createUserId: number;
  updateUserId: number;
}) => {
  const [result] = await db.insert(direccionesClientes).values(data).$returningId();
  const [address] = await db
    .select()
    .from(direccionesClientes)
    .where(eq(direccionesClientes.idDireccion, result.idDireccion));

  return address;
};

export const deleteAddressById = async (idDireccion: number) => {
  await db
    .delete(direccionesClientes)
    .where(eq(direccionesClientes.idDireccion, idDireccion));
};

export const findAddressById = async (idDireccion: number) => {
  const [address] = await db
    .select()
    .from(direccionesClientes)
    .where(eq(direccionesClientes.idDireccion, idDireccion));

  return address;
};

export const removePrincipalAddress = async (clientId: number) => {
  await db
    .update(direccionesClientes)
    .set({
      esPrincipal: false,
    })
    .where(eq(direccionesClientes.idCliente, clientId));
};

export const setPrincipalAddress = async (addressId: number) => {
  await db
    .update(direccionesClientes)
    .set({
      esPrincipal: true,
    })
    .where(eq(direccionesClientes.idDireccion, addressId));
};
