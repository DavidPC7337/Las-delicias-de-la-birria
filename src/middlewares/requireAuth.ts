import { authMiddleware } from "./authMiddleware";
import { errorResponse } from "../lib/safeResponse";
import { findUserById } from "../repositories/userRepository";
import { findClientById } from "../repositories/clientRespository";

type Guarded = { id: number } | Response;

const deny = (status: number, error: string) =>
  new Response(JSON.stringify(errorResponse(error)), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

// El JWT puede estar vigente aunque el admin haya sido desactivado o cambiado
// de rol, así que además del token se vuelve a consultar la BD.
export const requireAdmin = async (request: Request): Promise<Guarded> => {
  const auth = authMiddleware(request);
  if (!auth.valid) return deny(401, auth.error);
  if (auth.payload.accountType !== "user" || auth.payload.rol !== "Administrador") {
    return deny(403, "FORBIDDEN");
  }

  const user = await findUserById(auth.payload.id);
  if (!user || user.rol !== "Administrador" || user.estaActivo === false) {
    return deny(403, "FORBIDDEN");
  }

  return { id: user.idUsuario };
};

export const requireClient = async (request: Request): Promise<Guarded> => {
  const auth = authMiddleware(request);
  if (!auth.valid) return deny(401, auth.error);
  if (auth.payload.accountType !== "client") return deny(403, "FORBIDDEN");

  const client = await findClientById(auth.payload.id);
  if (!client || !client.estaActivo) return deny(403, "FORBIDDEN");

  return { id: client.idCliente };
};
