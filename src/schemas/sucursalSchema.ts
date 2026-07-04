import { z } from "zod";

const multimediaSchema = z.array(z.object({
  urlRecurso: z.string().min(1, "La URL del recurso es requerida"),
  nombre: z.string().min(1, "El nombre es requerido"),
  tipoArchivo: z.string().min(1),
  altText: z.string().optional().nullable(),
  esPrincipal: z.boolean().optional(),
})).optional();

export const createSucursalSchema = z.object({
  idEmpresa: z.number().int().positive("La empresa es requerida"),
  nombre: z
    .string()
    .trim()
    .min(1, "El nombre es requerido")
    .max(100, "El nombre no puede exceder 100 caracteres"),
  whatsapp: z
    .string()
    .trim()
    .min(1, "El whatsapp es requerido")
    .max(15, "El whatsapp no puede exceder 15 caracteres"),
  calle: z
    .string()
    .trim()
    .min(1, "La calle es requerida")
    .max(150, "La calle no puede exceder 150 caracteres"),
  colonia: z
    .string()
    .trim()
    .min(1, "La colonia es requerida")
    .max(100, "La colonia no puede exceder 100 caracteres"),
  codigoPostal: z
    .string()
    .trim()
    .min(1, "El código postal es requerido")
    .max(10, "El código postal no puede exceder 10 caracteres"),
  urlMaps: z
    .string()
    .url("La URL de Maps no es válida")
    .optional()
    .nullable(),
  estaActiva: z.boolean().optional(),
  multimedia: multimediaSchema,
});

export const updateSucursalSchema = z.object({
  idEmpresa: z.number().int().positive().optional(),
  nombre: z
    .string()
    .trim()
    .min(1, "El nombre es requerido")
    .max(100)
    .optional(),
  whatsapp: z
    .string()
    .trim()
    .min(1, "El whatsapp es requerido")
    .max(15)
    .optional(),
  calle: z
    .string()
    .trim()
    .min(1, "La calle es requerida")
    .max(150)
    .optional(),
  colonia: z
    .string()
    .trim()
    .min(1, "La colonia es requerida")
    .max(100)
    .optional(),
  codigoPostal: z
    .string()
    .trim()
    .min(1, "El código postal es requerido")
    .max(10)
    .optional(),
  urlMaps: z
    .string()
    .url("La URL de Maps no es válida")
    .optional()
    .nullable(),
  estaActiva: z.boolean().optional(),
  multimedia: multimediaSchema,
});
