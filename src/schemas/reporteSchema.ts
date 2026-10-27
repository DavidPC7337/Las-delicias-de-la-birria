import { z } from "zod";
import {
  REPORTE_TIPOS,
  REPORTE_ESTADOS,
  REPORTE_DESCRIPCION_MIN,
  REPORTE_DESCRIPCION_MAX,
  REPORTE_RESPUESTA_MAX,
} from "../lib/reporteLabels";

// .strict() rechaza campos extra como idCliente o estado: el cliente sale del JWT.
export const createReporteSchema = z
  .object({
    tipo: z.enum(REPORTE_TIPOS, "Tipo de reporte inválido"),
    idOrden: z.number().int().positive().nullable().optional(),
    descripcion: z
      .string()
      .trim()
      .min(REPORTE_DESCRIPCION_MIN, `La descripción debe tener al menos ${REPORTE_DESCRIPCION_MIN} caracteres`)
      .max(REPORTE_DESCRIPCION_MAX, `La descripción no puede exceder ${REPORTE_DESCRIPCION_MAX} caracteres`),
  })
  .strict();

export const updateReporteSchema = z
  .object({
    estado: z.enum(REPORTE_ESTADOS, "Estado inválido").optional(),
    respuestaAdmin: z
      .string()
      .trim()
      .max(REPORTE_RESPUESTA_MAX, `La respuesta no puede exceder ${REPORTE_RESPUESTA_MAX} caracteres`)
      .nullable()
      .optional(),
  })
  .strict()
  .refine((d) => d.estado !== undefined || d.respuestaAdmin !== undefined, {
    message: "Nada que actualizar",
  });

export const reporteFiltersSchema = z.object({
  estado: z.enum(REPORTE_ESTADOS).optional(),
  tipo: z.enum(REPORTE_TIPOS).optional(),
});

export const reporteIdSchema = z.coerce.number().int().positive();
