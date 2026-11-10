export const prerender = false;
import type { APIRoute } from "astro";
import { errorResponse, successResponse } from "../../../../../lib/safeResponse";
import { requireClient } from "../../../../../middlewares/requireAuth";
import { createAddressSchema } from "../../../../../schemas/addressSchema";
import { createAddress, getAllAddresses } from "../../../../../services/addressServices";

// create_user_id / update_user_id apuntan a usuarios; un cliente no es usuario,
// así que se usa el usuario de sistema (igual que en el registro).
const SYSTEM_USER_ID = 1;

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

// Direcciones del cliente autenticado; el id sale del JWT, nunca de la URL.
export const GET: APIRoute = async ({ request }) => {
  const auth = await requireClient(request);
  if (auth instanceof Response) return auth;

  const result = await getAllAddresses(auth.id);
  if (!result.success) return json(errorResponse(result.error), 404);

  return json(successResponse(result.data), 200);
};

export const POST: APIRoute = async ({ request }) => {
  const auth = await requireClient(request);
  if (auth instanceof Response) return auth;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json(errorResponse("INVALID_JSON"), 400);
  }

  const parsed = createAddressSchema.safeParse(body);
  if (!parsed.success) {
    return json(errorResponse("VALIDATION_ERROR", parsed.error.issues), 400);
  }

  const result = await createAddress(auth.id, parsed.data, SYSTEM_USER_ID);
  if (!result.success) return json(errorResponse(result.error), 409);

  return json(successResponse(result.data), 201);
};
