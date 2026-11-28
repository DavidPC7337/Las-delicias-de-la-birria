import { z } from "zod";

export const nombreSchema = z
  .string()
  .trim()
  .min(3, "El nombre debe tener al menos 3 caracteres")
  .max(100, "El nombre no puede exceder 100 caracteres")
  .regex(/^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]+$/, "Solo se permiten letras y espacios");

export const apellidoSchema = z
  .string()
  .trim()
  .min(3, "El apellido debe tener al menos 3 caracteres")
  .max(100, "El apellido no puede exceder 100 caracteres")
  .regex(/^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]+$/, "Solo se permiten letras y espacios");

export const correoSchema = z
  .email("Correo electrónico inválido")
  .trim()
  .toLowerCase()
  .max(255, "El correo electrónico no puede exceder 255 caracteres");

export const telefonoSchema = z
  .string()
  .trim()
  .min(10, "El teléfono debe tener al menos 10 caracteres")
  .max(20, "El teléfono no puede exceder 20 caracteres");

export const passwordSchema = z
  .string()
  .min(4, "La contraseña debe tener al menos 4 caracteres")
  .max(20, "La contraseña no puede exceder 20 caracteres")
  .regex(/[A-Z]/, "La contraseña debe contener una mayúscula")
  .regex(/[a-z]/, "La contraseña debe contener una minúscula")
  .regex(/[0-9]/, "La contraseña debe contener un número")
  .regex(/[!@#$%^&*(),.?\":{}|<>]/, "La contraseña debe contener un carácter especial");

const estaActivoSchema = z.boolean().optional().default(true);

export const createClientSchema = z.object({
  nombre: nombreSchema,
  apellidoPaterno: apellidoSchema,
  apellidoMaterno: apellidoSchema.optional(),
  telefono: telefonoSchema,
  correo: correoSchema,
  password: passwordSchema,
  estaActivo: estaActivoSchema,
});

export const updateClientSchema = z.object({
  nombre: nombreSchema.optional(),
  apellidoPaterno: apellidoSchema.optional(),
  apellidoMaterno: apellidoSchema.optional(),
  telefono: telefonoSchema.optional(),
  correo: correoSchema.optional(),
  estaActivo: z.boolean().optional(),
});

export const changeClientPasswordSchema = z
  .object({
    passwordActual: z.string(),
    passwordNueva: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.passwordNueva === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Las contraseñas no coinciden",
  });

export const clientIdSchema = z.object({
  idCliente: z.coerce.number().int().positive(),
});

export const clientResponseSchema = z.object({
  idCliente: z.number().int().positive(),
  nombre: nombreSchema,
  apellidoPaterno: apellidoSchema,
  apellidoMaterno: apellidoSchema.nullable(),
  telefono: telefonoSchema,
  correo: correoSchema,
  estaActivo: z.boolean(),

  createDate: z.date(),
  createUserId: z.number().int().positive().nullable(),

  updateDate: z.date(),
  updateUserId: z.number().int().positive().nullable(),

  rowId: z.bigint(),
});

export const clientDbSchema = clientResponseSchema.extend({
  passwordHash: z.string(),
});
