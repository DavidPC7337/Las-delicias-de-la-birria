import { z } from "zod";

export const createGrupoSchema = z.object({
  nombre: z.string().trim().min(1, "El nombre es requerido").max(100),
  descripcion: z.string().trim().max(255).optional().nullable(),
  tipoCategoria: z.enum(["comida", "bebida"]).default("comida"),
  maxSeleccionados: z.number().int().min(0, "Debe ser 0 o mayor").default(0),
});

export const updateGrupoSchema = z.object({
  nombre: z.string().trim().min(1).max(100).optional(),
  descripcion: z.string().trim().max(255).optional().nullable(),
  tipoCategoria: z.enum(["comida", "bebida"]).optional(),
  maxSeleccionados: z.number().int().min(0).optional(),
});

export const createToppingSchema = z.object({
  idGrupo: z.coerce.number().int().positive("El grupo es requerido"),
  nombre: z.string().trim().min(1, "El nombre es requerido").max(100),
  descripcion: z.string().trim().max(255).optional().nullable(),
  precioExtra: z
    .string()
    .or(z.number())
    .transform((v) => (v === "" ? "0" : v))
    .refine(
      (v) => {
        const num = typeof v === "string" ? parseFloat(v) : v;
        return !isNaN(num) && num >= 0;
      },
      { message: "El costo adicional debe ser 0 o mayor" },
    )
    .optional()
    .default("0"),
  vigenciaHasta: z
    .string()
    .optional()
    .nullable()
    .transform((v) => (v === "" ? null : v))
    .refine(
      (v) => {
        if (!v) return true;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return new Date(v) >= today;
      },
      { message: "La fecha de vigencia no puede ser anterior a hoy" },
    ),
});

export const updateToppingSchema = z.object({
  idGrupo: z.coerce.number().int().positive().optional(),
  nombre: z.string().trim().min(1).max(100).optional(),
  descripcion: z.string().trim().max(255).optional().nullable(),
  precioExtra: z
    .string()
    .or(z.number())
    .transform((v) => (v === "" ? "0" : v))
    .refine(
      (v) => {
        const num = typeof v === "string" ? parseFloat(v) : v;
        return !isNaN(num) && num >= 0;
      },
      { message: "El costo adicional debe ser 0 o mayor" },
    )
    .optional(),
  vigenciaHasta: z
    .string()
    .optional()
    .nullable()
    .transform((v) => (v === "" ? null : v))
    .refine(
      (v) => {
        if (!v) return true;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return new Date(v) >= today;
      },
      { message: "La fecha de vigencia no puede ser anterior a hoy" },
    ),
});
