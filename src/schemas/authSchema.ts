import { correoSchema } from "./userSchema";
import { nombreSchema, apellidoSchema, telefonoSchema, passwordSchema } from "./clientSchema";
import z from "zod";

export const loginSchema = z.object({
  correo: correoSchema,
  password: z.string().min(1, "La contraseña es requerida"),
});

const estaActivoSchema = z.boolean().optional().default(true);

export const registerSchema = z.object({
  nombre: nombreSchema,
  apellidoPaterno: apellidoSchema,
  apellidoMaterno: apellidoSchema.optional(),
  telefono: telefonoSchema,
  correo: correoSchema,
  password: passwordSchema,
  confirmPassword: z.string(),
  estaActivo: estaActivoSchema,
}).refine((data) => data.password === data.confirmPassword, {
  message: "Las contraseñas no coinciden",
  path: ["confirmPassword"],
});
