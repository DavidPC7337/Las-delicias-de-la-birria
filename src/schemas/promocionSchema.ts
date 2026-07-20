import { z } from "zod";

const detalleSchema = z.object({
  idProducto: z.number().positive().optional(),
  idCombo: z.number().positive().optional(),
  cantidad: z.number().positive().default(1),
}).refine(
  (data) => (data.idProducto != null && data.idCombo == null) || (data.idProducto == null && data.idCombo != null),
  { message: "Cada detalle debe tener solo idProducto o solo idCombo" },
);

export const createPromocionSchema = z.object({
  nombre: z.string().min(1, "El nombre es requerido"),
  descripcion: z.string().optional().nullable(),
  tipoDescuento: z.enum(["Porcentaje", "PrecioEspecial"]),
  valorDescuento: z.string().or(z.number()).refine(
    (v) => {
      const n = typeof v === "string" ? parseFloat(v) : v;
      return !isNaN(n) && n > 0;
    },
    { message: "El valor del descuento debe ser un número positivo" },
  ),
  vigenciaInicio: z.string().optional().nullable().transform((v) => (v === "" ? null : v)),
  vigenciaFin: z.string().optional().nullable().transform((v) => (v === "" ? null : v)),
  multimedia: z
    .array(
      z.object({
        urlRecurso: z.string(),
        nombre: z.string(),
        tipoArchivo: z.string(),
        altText: z.string().optional().nullable(),
        esPrincipal: z.boolean().optional(),
      }),
    )
    .optional(),
  detalles: z.array(detalleSchema).min(1, "Debe agregar al menos un producto o combo a la promoción"),
}).refine(
  (data) => {
    if (data.tipoDescuento === "Porcentaje") {
      const pct = typeof data.valorDescuento === "string" ? parseFloat(data.valorDescuento) : data.valorDescuento;
      return pct > 0 && pct <= 100;
    }
    return true;
  },
  { message: "El porcentaje debe estar entre 1 y 100" },
);

export const updatePromocionSchema = z.object({
  nombre: z.string().min(1).optional(),
  descripcion: z.string().optional().nullable(),
  tipoDescuento: z.enum(["Porcentaje", "PrecioEspecial"]).optional(),
  valorDescuento: z.string().or(z.number()).optional(),
  vigenciaInicio: z.string().optional().nullable().transform((v) => (v === "" ? null : v)),
  vigenciaFin: z.string().optional().nullable().transform((v) => (v === "" ? null : v)),
  multimedia: z
    .array(
      z.object({
        urlRecurso: z.string(),
        nombre: z.string(),
        tipoArchivo: z.string(),
        altText: z.string().optional().nullable(),
        esPrincipal: z.boolean().optional(),
      }),
    )
    .optional(),
  detalles: z.array(detalleSchema).optional(),
});
