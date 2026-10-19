export const prerender = false;
import type { APIRoute } from "astro";
import { authMiddleware } from "../../../../middlewares/authMiddleware";
import { errorResponse, successResponse } from "../../../../lib/safeResponse";
import { updateOwnProfileSchema } from "../../../../schemas/clientSchema";
import { updateOwnProfile } from "../../../../services/clientProfileService";

// Edita solo el perfil del cliente autenticado. El id sale del JWT; esta ruta
// no recibe id en la URL y el schema (.strict) rechaza un id en el body.
export const PATCH: APIRoute = async ({ request }) => {
  const auth = authMiddleware(request);
  if (!auth.valid) {
    return new Response(JSON.stringify(errorResponse(auth.error)), { status: 401 });
  }
  if (auth.payload.accountType !== "client") {
    return new Response(JSON.stringify(errorResponse("FORBIDDEN")), { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify(errorResponse("INVALID_JSON")), { status: 400 });
  }

  const parsed = updateOwnProfileSchema.safeParse(body);
  if (!parsed.success) {
    return new Response(
      JSON.stringify(errorResponse("VALIDATION_ERROR", parsed.error.issues)),
      { status: 400 },
    );
  }

  const result = await updateOwnProfile(auth.payload.id, parsed.data);
  if (!result.success) {
    return new Response(JSON.stringify(errorResponse(result.error)), { status: 404 });
  }

  return new Response(JSON.stringify(successResponse(result.data)), { status: 200 });
};
