import { z } from "zod";

const whatsappSchema = z
  .string()
  .trim()
  .min(1, "El whatsapp es requerido")
  .max(20, "El whatsapp no puede exceder 20 caracteres");

export const createEmpresaSchema = z.object({
  nombreComercial: z
    .string()
    .trim()
    .min(1, "El nombre comercial es requerido")
    .max(150, "El nombre comercial no puede exceder 150 caracteres"),
  razonSocial: z
    .string()
    .trim()
    .max(150)
    .optional()
    .nullable(),
  rfc: z
    .string()
    .trim()
    .max(13, "El RFC no puede exceder 13 caracteres")
    .optional()
    .nullable(),
  whatsapp: whatsappSchema,
  domicilioFiscal: z
    .string()
    .trim()
    .optional()
    .nullable(),
});

export const updateEmpresaSchema = z.object({
  nombreComercial: z
    .string()
    .trim()
    .min(1, "El nombre comercial es requerido")
    .max(150)
    .optional(),
  razonSocial: z
    .string()
    .trim()
    .max(150)
    .optional()
    .nullable(),
  rfc: z
    .string()
    .trim()
    .max(13)
    .optional()
    .nullable(),
  whatsapp: whatsappSchema.optional(),
  domicilioFiscal: z
    .string()
    .trim()
    .optional()
    .nullable(),
});
