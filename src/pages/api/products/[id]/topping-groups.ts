export const prerender = false;
import type { APIRoute } from "astro";
import { errorResponse, successResponse } from "../../../../lib/safeResponse";
import { getGruposByProduct, syncGruposForProduct } from "../../../../services/toppingServices";
import { safeSerialize } from "../../../../lib/serialize";
import { authMiddleware } from "../../../../middlewares/authMiddleware";
import { roleMiddleware } from "../../../../middlewares/rolMiddleware";

export const GET: APIRoute = async ({ request, params }) => {
  const auth = authMiddleware(request);
  if (!auth.valid) return new Response(JSON.stringify(errorResponse("NO_AUTHORIZED")), { status: 401 });
  if (!roleMiddleware(auth.payload, ["Administrador"])) return new Response(JSON.stringify(errorResponse("FORBIDDEN")), { status: 403 });

  const productId = Number(params.id);
  if (isNaN(productId)) return new Response(JSON.stringify(errorResponse("INVALID_ID")), { status: 400 });

  const grupos = await getGruposByProduct(productId);
  return new Response(JSON.stringify(successResponse(safeSerialize(grupos))), { status: 200 });
};

export const PUT: APIRoute = async ({ request, params }) => {
  const auth = authMiddleware(request);
  if (!auth.valid) return new Response(JSON.stringify(errorResponse("NO_AUTHORIZED")), { status: 401 });
  if (!roleMiddleware(auth.payload, ["Administrador"])) return new Response(JSON.stringify(errorResponse("FORBIDDEN")), { status: 403 });

  const productId = Number(params.id);
  if (isNaN(productId)) return new Response(JSON.stringify(errorResponse("INVALID_ID")), { status: 400 });

  const body = await request.json();
  const grupoIds: number[] = body.grupoIds ?? [];

  const result = await syncGruposForProduct(productId, grupoIds, auth.payload.id);
  if (!result.success) return new Response(JSON.stringify(errorResponse(result.error)), { status: 400 });

  return new Response(JSON.stringify(successResponse(null)), { status: 200 });
};
