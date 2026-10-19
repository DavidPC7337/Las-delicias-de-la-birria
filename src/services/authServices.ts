import { generateToken } from "../lib/jwt";
import {
  findClientByEmail,
  findClientById,
} from "../repositories/clientRespository";
import { findUserByEmail, findUserById } from "../repositories/userRepository";
import bcrypt from "bcrypt";
import type { ClientAccount } from "../types/clientTypes";
import type { UserAccount } from "../types/userTypes";
import { type AuthType } from "../types/authTypes";
import { findAddressesByClientId } from "../repositories/addressRepository";
import { mapAddress } from "../mappers/address.mapper";

export const validateUserSession = async (
  user: UserAccount,
  password: string,
) => {
  if (user.estaActivo !== true) {
    return { success: false, error: "ACCOUNT_DISABLED" };
  }

  const isValid = await bcrypt.compare(password, user.passwordHash);

  if (!isValid) {
    return { success: false, error: "INVALID_CREDENTIALS" };
  }

  const token = generateToken({
    id: user.idUsuario,
    accountType: "user",
    rol: user.rol,
  });

  return {
    success: true,
    token,
    user: {
      id: user.idUsuario,
      nombre: user.nombre,
      correo: user.correo,
      rol: user.rol,
      debeCambiarContrasena: user.debeCambiarContrasena === true,
    },
  };
};

export const validateClientSession = async (
  client: ClientAccount,
  password: string,
) => {
  if (!client.estaActivo) {
    return { success: false, error: "ACCOUNT_DISABLED" };
  }

  const isValid = await bcrypt.compare(password, client.passwordHash);

  if (!isValid) {
    return { success: false, error: "INVALID_CREDENTIALS" };
  }

  const token = generateToken({
    id: client.idCliente,
    accountType: "client",
  });

  return {
    success: true,
    token,
    user: {
      id: client.idCliente,
      nombre: client.nombre,
      correo: client.correo,
    },
  };
};

export const login = async (correo: string, password: string) => {
  const user = await findUserByEmail(correo);

  if (user) {
    return validateUserSession(user, password);
  }

  const client = await findClientByEmail(correo);

  if (client) {
    return validateClientSession(client, password);
  }

  return { success: false, error: "INVALID_CREDENTIALS" };
};

export const getCurrentAccount = async (payload: AuthType) => {
  if (payload.accountType === "user") {
    const user = await findUserById(payload.id);

    if (!user) {
      return {
        success: false,
        error: "ACCOUNT_NOT_FOUND",
      };
    }

    return {
      success: true,
      data: {
        id: user.idUsuario,
        nombre: user.nombre,
        correo: user.correo,
        rol: user.rol,
        estaActivo: user.estaActivo,
        debeCambiarContrasena: user.debeCambiarContrasena === true,
      },
    };
  }

  const client = await findClientById(payload.id);

  if (!client) {
    return {
      success: false,
      error: "ACCOUNT_NOT_FOUND",
    };
  }

  const addresses = await findAddressesByClientId(client.idCliente);

  return {
    success: true,
    data: {
      id: client.idCliente,
      nombre: client.nombre,
      apellidoPaterno: client.apellidoPaterno,
      apellidoMaterno: client.apellidoMaterno,
      telefono: client.telefono,
      correo: client.correo,
      estaActivo: client.estaActivo,
      nombreVisible: client.nombreVisible ?? null,
      fotoUrl: client.fotoUrl ?? null,
      preferencias: client.preferencias ?? null,
      direcciones: addresses.map(mapAddress),
    },
  };
};
