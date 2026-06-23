import { z } from "zod";

export const createClienteSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(1, "El nombre es obligatorio.")
    .max(100, "El nombre no puede exceder los 100 caracteres."),

  apellidoPaterno: z
    .string()
    .trim()
    .min(1, "El apellido paterno es obligatorio.")
    .max(100, "El apellido paterno no puede exceder los 100 caracteres."),

  apellidoMaterno: z
    .string()
    .trim()
    .max(100, "El apellido materno no puede exceder los 100 caracteres.")
    .optional(),

  telefono: z
    .string()
    .trim()
    .min(10, "El teléfono debe tener al menos 10 caracteres.")
    .max(20, "El teléfono no puede exceder los 20 caracteres."),

  correoElectronico: z
    .string()
    .trim()
    .email("Correo electrónico inválido.")
    .max(255, "El correo electrónico no puede exceder los 255 caracteres."),

  estaActivo: z.boolean().optional().default(true),
});

export const updateClienteSchema = createClienteSchema.partial();

export const clienteIdSchema = z.object({
  idCliente: z.coerce.number().int().positive(),
});

export const clienteResponseSchema = z.object({
  idCliente: z.number().int().positive(),
  nombre: z.string(),
  apellidoPaterno: z.string(),
  apellidoMaterno: z.string().nullable(),
  telefono: z.string(),
  correoElectronico: z.string().email(),
  estaActivo: z.boolean(),
  createDate: z.date(),
  createUserId: z.number().int(),
  updateDate: z.date(),
  updateUserId: z.number().int(),
  rowId: z.bigint(),
});
