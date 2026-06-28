import { createAddressSchema } from "../schemas/addressSchema";
import {
  createClientSchema,
  updateClientSchema,
  clientResponseSchema,
  clientDbSchema,
} from "../schemas/clientSchema";
import { z } from "astro/zod";

export type CreateClient = z.infer<typeof createClientSchema>;
export type UpdateClient = z.infer<typeof updateClientSchema>;
export type ClientResponse = z.infer<typeof clientResponseSchema>;
export type ClientDb = z.infer<typeof clientDbSchema>;

export type ClientAccount = {
  idCliente: number;
  nombre: string;
  correo: string;
  passwordHash: string;
  estaActivo: boolean;
};

export type CreateAddress = z.infer<typeof createAddressSchema>;
