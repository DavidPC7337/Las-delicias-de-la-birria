import { z } from "zod/v4";

const nombreSchema = z
  .string()
  .trim()
  .min(3, "El nombre debe tener al menos 3 caracteres")
  .max(100, "El nombre no puede exceder 100 caracteres")
  .regex(/^[A-Za-zÁÉÍÓÚáéíóúÑñ0-9\s]+$/, "Solo se permiten letras, números y espacios");

export const correoSchema = z
  .email("Correo electrónico inválido")
  .trim()
  .toLowerCase();

const passwordSchema = z
  .string()
  .min(4, "La contraseña debe tener al menos 4 caracteres")
  .max(20, "La contraseña no puede exceder 20 caracteres")
  .regex(/[A-Z]/, "La contraseña debe contener una mayúscula")
  .regex(/[a-z]/, "La contraseña debe contener una minúscula")
  .regex(/[0-9]/, "La contraseña debe contener un número")
  .regex(/[!@#$%^&*(),.?":{}|<>]/, "La contraseña debe contener un carácter especial");

const rolSchema = z.enum(["Administrador", "Mesero", "Cocinero Comida", "Cocinero Bebidas"]);

const estaActivo = z.boolean().optional().default(true);

export const createUserSchema = z.object({
  nombre: nombreSchema,
  correo: correoSchema,
  password: passwordSchema,
  rol: rolSchema,
  estaActivo: estaActivo,
});

export const updateUserSchema = z.object({
  nombre: nombreSchema.optional(),
  correo: correoSchema.optional(),
  rol: rolSchema.optional(),
  estaActivo: z.boolean().optional(),
});

export const changePasswordSchema = z
  .object({
    passwordActual: z.string(),
    passwordNueva: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.passwordNueva === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Las contraseñas no coinciden",
  });

export const adminResetPasswordSchema = z
  .object({
    passwordNueva: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.passwordNueva === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Las contraseñas no coinciden",
  });

export const userResponseSchema = z.object({
  idUsuario: z.number().int().positive(),
  nombre: nombreSchema,
  correo: correoSchema,
  rol: rolSchema,
  estaActivo: z.boolean(),

  createDate: z.date(),
  createUserId: z.number().int().positive().nullable(),

  updateDate: z.date(),
  updateUser: z.number().int().positive().nullable(),

  rowId: z.bigint(),
});

export const userDbSchema = userResponseSchema.extend({
  passwordHash: z.string(),
});

export type CreateUser = z.infer<typeof createUserSchema>;
export type UpdateUser = z.infer<typeof updateUserSchema>;
export type ChangePassword = z.infer<typeof changePasswordSchema>;
export type UserResponse = z.infer<typeof userResponseSchema>;
export type UserDb = z.infer<typeof userDbSchema>;
