export const prerender = false;
import type { APIRoute } from "astro";
import { createGrupoSchema } from "../../../schemas/toppingSchemas";
import { errorResponse, successResponse } from "../../../lib/safeResponse";
import { getAllGrupos, createGrupo } from "../../../services/toppingServices";
import { safeSerialize } from "../../../lib/serialize";
import { authMiddleware } from "../../../middlewares/authMiddleware";
import { roleMiddleware } from "../../../middlewares/rolMiddleware";

export const GET: APIRoute = async ({ request }) => {
  const auth = authMiddleware(request);
  if (!auth.valid) return new Response(JSON.stringify(errorResponse("NO_AUTHORIZED")), { status: 401 });
  if (!roleMiddleware(auth.payload, ["Administrador"])) return new Response(JSON.stringify(errorResponse("FORBIDDEN")), { status: 403 });

  const url = new URL(request.url);
  const tipoCategoria = url.searchParams.get("tipoCategoria") ?? undefined;

  const grupos = await getAllGrupos(tipoCategoria);
  return new Response(JSON.stringify(successResponse(safeSerialize(grupos))), { status: 200 });
};

export const POST: APIRoute = async ({ request }) => {
  const auth = authMiddleware(request);
  if (!auth.valid) return new Response(JSON.stringify(errorResponse("NO_AUTHORIZED")), { status: 401 });
  if (!roleMiddleware(auth.payload, ["Administrador"])) return new Response(JSON.stringify(errorResponse("FORBIDDEN")), { status: 403 });

  const body = await request.json();
  const result = createGrupoSchema.safeParse(body);
  if (!result.success) {
    return new Response(JSON.stringify(errorResponse("VALIDATION_ERROR", result.error.issues)), { status: 400 });
  }

  const grupo = await createGrupo(result.data, auth.payload.id);
  return new Response(JSON.stringify(successResponse(safeSerialize(grupo))), { status: 201 });
};
