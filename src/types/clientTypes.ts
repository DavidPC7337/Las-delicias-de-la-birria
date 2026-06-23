import {
  createClienteSchema,
  updateClienteSchema,
  clienteIdSchema,
  clienteResponseSchema,
} from "../schemas/clientSchema";
import { z } from "astro/zod";

export type CreateClient = z.infer<typeof createClienteSchema>;
export type UpdateClient = z.infer<typeof updateClienteSchema>;
export type ClientId = z.infer<typeof clienteIdSchema>;
export type ClientResponse = z.infer<typeof clienteResponseSchema>;
