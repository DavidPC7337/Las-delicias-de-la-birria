import { z } from "zod";

const nombreSchema = z
  .string()
  .trim()
  .min(1, "El nombre es requerido")
  .max(100, "El nombre no puede exceder 100 caracteres");

const descripcionSchema = z
  .string()
  .trim()
  .min(1, "La descripción es requerida");

const gramajeSchema = z
  .string()
  .trim()
  .min(1, "El gramaje es requerido")
  .max(50, "El gramaje no puede exceder 50 caracteres");

const precioSchema = z
  .string()
  .or(z.number())
  .transform((v) => {
    const n = typeof v === "string" ? parseFloat(v) : v;
    return (Math.round(n * 100) / 100).toFixed(2);
  })
  .refine((v) => {
    const n = parseFloat(v);
    return !isNaN(n) && n >= 0;
  }, "El precio debe ser un número válido mayor o igual a 0");

const vigenciaHastaSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Formato de fecha inválido (YYYY-MM-DD)")
  .refine((dateStr) => {
    const date = new Date(dateStr + "T23:59:59");
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date >= today;
  }, "La vigencia debe ser una fecha igual o posterior a hoy");

const multimediaItemSchema = z.object({
  urlRecurso: z.string().url("La URL del recurso no es válida"),
  nombre: z.string().min(1, "El nombre del archivo es requerido").max(150),
  tipoArchivo: z.string().min(1, "El tipo de archivo es requerido").max(20),
  altText: z.string().nullable().optional(),
  esPrincipal: z.boolean().optional(),
});

export const createProductSchema = z.object({
  idCategoria: z.number().int().positive("La categoría es requerida"),
  nombre: nombreSchema,
  descripcion: descripcionSchema,
  gramaje: gramajeSchema,
  precio: precioSchema,
  vigenciaHasta: vigenciaHastaSchema.optional().nullable(),
  multimedia: z.array(multimediaItemSchema).optional(),
});

export const updateProductSchema = z.object({
  idCategoria: z.number().int().positive().optional(),
  nombre: nombreSchema.optional(),
  descripcion: descripcionSchema.optional(),
  gramaje: gramajeSchema.optional(),
  precio: precioSchema.optional(),
  vigenciaHasta: vigenciaHastaSchema.optional().nullable(),
  multimedia: z.array(multimediaItemSchema).optional(),
});
