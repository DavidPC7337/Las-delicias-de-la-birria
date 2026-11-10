import { z } from "zod";

export const MAX_DIRECCIONES_POR_CLIENTE = 10;

// Campos opcionales: "" desde el formulario se guarda como null.
const optionalText = (max: number, message: string) =>
  z
    .string()
    .trim()
    .max(max, message)
    .transform((v) => (v === "" ? null : v))
    .nullable()
    .optional();

const addressFields = {
  aliasDireccion: optionalText(50, "El alias no puede exceder 50 caracteres."),
  calle: z.string().trim().min(1, "La calle es obligatoria.").max(150, "La calle no puede exceder 150 caracteres."),
  numeroExterior: optionalText(20, "El número exterior no puede exceder 20 caracteres."),
  numeroInterior: optionalText(20, "El número interior no puede exceder 20 caracteres."),
  colonia: z.string().trim().min(1, "La colonia es obligatoria.").max(100, "La colonia no puede exceder 100 caracteres."),
  codigoPostal: z.string().trim().regex(/^\d{5}$/, "El código postal debe tener 5 dígitos."),
  referencias: optionalText(500, "Las referencias no pueden exceder 500 caracteres."),
  urlMaps: z
    .url("URL inválida")
    .max(500, "La URL no puede exceder 500 caracteres.")
    .nullable()
    .optional()
    .or(z.literal("").transform(() => null)),
};

// .strict(): el idCliente nunca viaja en el body, sale del JWT.
export const createAddressSchema = z
  .object({
    ...addressFields,
    esPrincipal: z.boolean().optional().default(false),
  })
  .strict();

// Para cambiar la principal está su propio endpoint, por eso no va aquí.
export const updateAddressSchema = z
  .object(addressFields)
  .partial()
  .strict()
  .refine((d) => Object.keys(d).length > 0, { message: "Nada que actualizar" });

export const addressIdSchema = z.coerce.number().int().positive();
