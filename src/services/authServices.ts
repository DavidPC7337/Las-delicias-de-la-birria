import { generateToken } from "../lib/jwt";
import { findUserByEmail } from "../repositories/userRepository";
import bcrypt from "bcrypt";

export const loginUser = async (correo: string, password: string) => {
  const user = await findUserByEmail(correo);

  if (!user) {
    return { success: false, error: "USER_NOT_FOUND" };
  }

  if (!user.estaActivo) {
    return { success: false, error: "USER_DISABLED" };
  }

  const isValid = await bcrypt.compare(password, user.passwordHash);
  if (!isValid) {
    return { success: false, error: "INVALID_PASSWORD" };
  }

  const token = generateToken({
    id: user.idUsuario,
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
    },
  };
};
