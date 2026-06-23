import { correoSchema } from "./userSchema";
import z from "zod";

export const loginSchema = z.object({
  correo: correoSchema,
  password: z.string().min(1, "La contraseña es requerida"),
});
