import { z } from "zod";

export const createAddressSchema = z.object({
  aliasDireccion: z
    .string()
    .trim()
    .max(50, "El alias no puede exceder 50 caracteres.")
    .optional(),

  calle: z.string().trim().min(1, "La calle es obligatoria.").max(150),

  numeroExterior: z
    .string()
    .trim()
    .min(1, "El número exterior es obligatorio.")
    .max(20),

  numeroInterior: z.string().trim().max(20).optional(),

  colonia: z.string().trim().min(1, "La colonia es obligatoria.").max(100),

  codigoPostal: z
    .string()
    .trim()
    .min(1, "El código postal es obligatorio.")
    .max(10),

  referencias: z.string().trim().max(500).optional(),

  urlMaps: z.string().url("URL inválida").optional(),

  esPrincipal: z.boolean().optional().default(false),
});

export const changePrincipalAddressSchema = z.object({
  addressId: z.number().int().positive(),
});

export const updateAddressSchema = createAddressSchema.partial();
