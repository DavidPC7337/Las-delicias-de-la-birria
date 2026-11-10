export const prerender = false;
import type { APIRoute } from "astro";
import { errorResponse, successResponse } from "../../../../../../lib/safeResponse";
import { requireClient } from "../../../../../../middlewares/requireAuth";
import { addressIdSchema, updateAddressSchema } from "../../../../../../schemas/addressSchema";
import { deleteAddress, updateAddress } from "../../../../../../services/addressServices";

const SYSTEM_USER_ID = 1;

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

// Las consultas filtran por id_dirección Y id_cliente del JWT: la dirección de
// otro cliente responde 404, sin revelar que existe.
export const PATCH: APIRoute = async ({ request, params }) => {
  const auth = await requireClient(request);
  if (auth instanceof Response) return auth;

  const id = addressIdSchema.safeParse(params.addressId);
  if (!id.success) return json(errorResponse("INVALID_ADDRESS_ID"), 400);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json(errorResponse("INVALID_JSON"), 400);
  }

  const parsed = updateAddressSchema.safeParse(body);
  if (!parsed.success) {
    return json(errorResponse("VALIDATION_ERROR", parsed.error.issues), 400);
  }

  const result = await updateAddress(auth.id, id.data, parsed.data, SYSTEM_USER_ID);
  if (!result.success) return json(errorResponse(result.error), 404);

  return json(successResponse(result.data), 200);
};

export const DELETE: APIRoute = async ({ request, params }) => {
  const auth = await requireClient(request);
  if (auth instanceof Response) return auth;

  const id = addressIdSchema.safeParse(params.addressId);
  if (!id.success) return json(errorResponse("INVALID_ADDRESS_ID"), 400);

  const result = await deleteAddress(auth.id, id.data);
  if (!result.success) return json(errorResponse(result.error), 404);

  return json(successResponse(null), 200);
};
