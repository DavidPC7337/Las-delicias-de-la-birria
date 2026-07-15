export const prerender = false;
import type { APIRoute } from "astro";
import { updateGrupoSchema } from "../../../schemas/toppingSchemas";
import { errorResponse, successResponse } from "../../../lib/safeResponse";
import { getGrupoById, editGrupo, removeGrupo } from "../../../services/toppingServices";
import { safeSerialize } from "../../../lib/serialize";
import { authMiddleware } from "../../../middlewares/authMiddleware";
import { roleMiddleware } from "../../../middlewares/rolMiddleware";

export const GET: APIRoute = async ({ request, params }) => {
  const auth = authMiddleware(request);
  if (!auth.valid) return new Response(JSON.stringify(errorResponse("NO_AUTHORIZED")), { status: 401 });
  if (!roleMiddleware(auth.payload, ["Administrador"])) return new Response(JSON.stringify(errorResponse("FORBIDDEN")), { status: 403 });

  const id = Number(params.id);
  if (isNaN(id)) return new Response(JSON.stringify(errorResponse("INVALID_ID")), { status: 400 });

  const grupo = await getGrupoById(id);
  if (!grupo) return new Response(JSON.stringify(errorResponse("GRUPO_NOT_FOUND")), { status: 404 });

  return new Response(JSON.stringify(successResponse(safeSerialize(grupo))), { status: 200 });
};

export const PATCH: APIRoute = async ({ request, params }) => {
  const auth = authMiddleware(request);
  if (!auth.valid) return new Response(JSON.stringify(errorResponse("NO_AUTHORIZED")), { status: 401 });
  if (!roleMiddleware(auth.payload, ["Administrador"])) return new Response(JSON.stringify(errorResponse("FORBIDDEN")), { status: 403 });

  const id = Number(params.id);
  if (isNaN(id)) return new Response(JSON.stringify(errorResponse("INVALID_ID")), { status: 400 });

  const body = await request.json();
  const result = updateGrupoSchema.safeParse(body);
  if (!result.success) {
    return new Response(JSON.stringify(errorResponse("VALIDATION_ERROR", result.error.issues)), { status: 400 });
  }

  const updated = await editGrupo(id, result.data, auth.payload.id);
  if (!updated.success) return new Response(JSON.stringify(errorResponse(updated.error)), { status: 404 });

  return new Response(JSON.stringify(successResponse(safeSerialize(updated.data))), { status: 200 });
};

export const DELETE: APIRoute = async ({ request, params }) => {
  const auth = authMiddleware(request);
  if (!auth.valid) return new Response(JSON.stringify(errorResponse("NO_AUTHORIZED")), { status: 401 });
  if (!roleMiddleware(auth.payload, ["Administrador"])) return new Response(JSON.stringify(errorResponse("FORBIDDEN")), { status: 403 });

  const id = Number(params.id);
  if (isNaN(id)) return new Response(JSON.stringify(errorResponse("INVALID_ID")), { status: 400 });

  const result = await removeGrupo(id);
  if (!result.success) return new Response(JSON.stringify(errorResponse(result.error)), { status: 404 });

  return new Response(JSON.stringify(successResponse(null)), { status: 200 });
};
