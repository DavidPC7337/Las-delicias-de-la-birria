import bcrypt from "bcrypt";
import {
  findAllUsers,
  findUserById,
  insertUser,
  updateUserById,
  updatePasswordById,
} from "../repositories/userRepository";
import type { ServiceResponse } from "../types/serviceResponsesTypes";
import type { UserDTO } from "../dtos/user.dto";
import { toUserDTO } from "../mappers/user.mapper";

export const getUsers = async () => {
  return await findAllUsers();
};

export const createUser = async (data: {
  nombre: string;
  correo: string;
  password: string;
  rol: string;
}) => {
  const passwordHash = await bcrypt.hash(data.password, 10);

  return await insertUser({
    nombre: data.nombre,
    correo: data.correo,
    passwordHash,
    rol: data.rol,
  });
};

export const updateUser = async (
  id: number,
  data: {
    nombre?: string;
    correo?: string;
    rol?: string;
    estaActivo?: boolean;
  },
) => {
  const updated = await updateUserById(id, data);
  if (!updated) {
    return { success: false, error: "USER_NOT_FOUND" };
  }

  return { success: true, data: updated };
};

export const updatePasswordForUser = async (
  id: number,
  data: {
    passwordActual: string;
    passwordNueva: string;
    confirmPassword: string;
  },
) => {
  const user = await findUserById(id);
  console.log();

  if (!user) {
    return { success: false, error: "USER_NOT_FOUND" };
  }
  const isValid = await bcrypt.compare(data.passwordActual, user.passwordHash);
  if (!isValid) {
    return { success: false, error: "INVALID_PASSWORD" };
  }
  const newHash = await bcrypt.hash(data.passwordNueva, 10);
  await updatePasswordById(id, newHash);
  return { success: true };
};

export const getUserById = async (id: number) => {
  const user = await findUserById(id);
  if (!user) return null;
  return user;
};

export const updateUserData = async (
  id: number,
  data: any,
): Promise<ServiceResponse<UserDTO>> => {
  const user = await findUserById(id);

  if (!user) {
    return {
      success: false,
      error: "USER_NOT_FOUND",
    };
  }

  const updated = await updateUserById(id, data);

  if (!updated) {
    return {
      success: false,
      error: "USER_NOT_FOUND",
    };
  }

  return {
    success: true,
    data: toUserDTO(updated),
  };
};
