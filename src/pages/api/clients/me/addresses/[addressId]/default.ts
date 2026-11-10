export const prerender = false;
import type { APIRoute } from "astro";
import { errorResponse, successResponse } from "../../../../../../lib/safeResponse";
import { requireClient } from "../../../../../../middlewares/requireAuth";
import { addressIdSchema } from "../../../../../../schemas/addressSchema";
import { changePrincipalAddress } from "../../../../../../services/addressServices";

const SYSTEM_USER_ID = 1;

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

export const POST: APIRoute = async ({ request, params }) => {
  const auth = await requireClient(request);
  if (auth instanceof Response) return auth;

  const id = addressIdSchema.safeParse(params.addressId);
  if (!id.success) return json(errorResponse("INVALID_ADDRESS_ID"), 400);

  const result = await changePrincipalAddress(auth.id, id.data, SYSTEM_USER_ID);
  if (!result.success) return json(errorResponse(result.error), 404);

  return json(successResponse(null), 200);
};
