export const prerender = false;
import type { APIRoute } from "astro";
import { updateToppingSchema } from "../../../schemas/toppingSchemas";
import { errorResponse, successResponse } from "../../../lib/safeResponse";
import { editTopping, removeTopping } from "../../../services/toppingServices";
import { safeSerialize } from "../../../lib/serialize";
import { authMiddleware } from "../../../middlewares/authMiddleware";
import { roleMiddleware } from "../../../middlewares/rolMiddleware";

export const PATCH: APIRoute = async ({ request, params }) => {
  const auth = authMiddleware(request);
  if (!auth.valid) return new Response(JSON.stringify(errorResponse("NO_AUTHORIZED")), { status: 401 });
  if (!roleMiddleware(auth.payload, ["Administrador"])) return new Response(JSON.stringify(errorResponse("FORBIDDEN")), { status: 403 });

  const id = Number(params.id);
  if (isNaN(id)) return new Response(JSON.stringify(errorResponse("INVALID_ID")), { status: 400 });

  const body = await request.json();
  const result = updateToppingSchema.safeParse(body);
  if (!result.success) {
    return new Response(JSON.stringify(errorResponse("VALIDATION_ERROR", result.error.issues)), { status: 400 });
  }

  const updated = await editTopping(id, result.data, auth.payload.id);
  if (!updated.success) return new Response(JSON.stringify(errorResponse(updated.error)), { status: 404 });

  return new Response(JSON.stringify(successResponse(safeSerialize(updated.data))), { status: 200 });
};

export const DELETE: APIRoute = async ({ request, params }) => {
  const auth = authMiddleware(request);
  if (!auth.valid) return new Response(JSON.stringify(errorResponse("NO_AUTHORIZED")), { status: 401 });
  if (!roleMiddleware(auth.payload, ["Administrador"])) return new Response(JSON.stringify(errorResponse("FORBIDDEN")), { status: 403 });

  const id = Number(params.id);
  if (isNaN(id)) return new Response(JSON.stringify(errorResponse("INVALID_ID")), { status: 400 });

  const result = await removeTopping(id);
  if (!result.success) return new Response(JSON.stringify(errorResponse(result.error)), { status: 404 });

  return new Response(JSON.stringify(successResponse(null)), { status: 200 });
};
