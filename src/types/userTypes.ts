import type { z } from "zod/v4";
import type {
  changePasswordSchema,
  createUserSchema,
  updateUserSchema,
  userResponseSchema,
} from "../schemas/userSchema";

export type CreateUser = z.infer<typeof createUserSchema>;
export type UpdateUser = z.infer<typeof updateUserSchema>;
export type ChangeUserPassword = z.infer<typeof changePasswordSchema>;
export type UserResponse = z.infer<typeof userResponseSchema>;

export type UserAccount = {
  idUsuario: number;
  nombre: string;
  correo: string;
  rol: string;
  passwordHash: string;
  estaActivo: boolean | null;
  debeCambiarContrasena: boolean | null;
};
