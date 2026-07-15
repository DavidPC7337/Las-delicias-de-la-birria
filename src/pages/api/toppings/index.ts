export const prerender = false;
import type { APIRoute } from "astro";
import { createToppingSchema } from "../../../schemas/toppingSchemas";
import { errorResponse, successResponse } from "../../../lib/safeResponse";
import {
  getToppingsByGrupo,
  createTopping,
} from "../../../services/toppingServices";
import { safeSerialize } from "../../../lib/serialize";
import { authMiddleware } from "../../../middlewares/authMiddleware";
import { roleMiddleware } from "../../../middlewares/rolMiddleware";

export const GET: APIRoute = async ({ request, url }) => {
  const auth = authMiddleware(request);
  if (!auth.valid)
    return new Response(JSON.stringify(errorResponse("NO_AUTHORIZED")), {
      status: 401,
    });
  if (!roleMiddleware(auth.payload, ["Administrador"]))
    return new Response(JSON.stringify(errorResponse("FORBIDDEN")), {
      status: 403,
    });

  const grupoId = Number(url.searchParams.get("idGrupo"));
  if (isNaN(grupoId))
    return new Response(JSON.stringify(errorResponse("ID_GRUPO_REQUIRED")), {
      status: 400,
    });

  const toppings = await getToppingsByGrupo(grupoId);
  return new Response(
    JSON.stringify(successResponse(safeSerialize(toppings))),
    { status: 200 },
  );
};

export const POST: APIRoute = async ({ request }) => {
  const auth = authMiddleware(request);
  if (!auth.valid)
    return new Response(JSON.stringify(errorResponse("NO_AUTHORIZED")), {
      status: 401,
    });
  if (!roleMiddleware(auth.payload, ["Administrador"]))
    return new Response(JSON.stringify(errorResponse("FORBIDDEN")), {
      status: 403,
    });

  const body = await request.json();
  const result = createToppingSchema.safeParse(body);
  if (!result.success) {
    return new Response(
      JSON.stringify(errorResponse("VALIDATION_ERROR", result.error.issues)),
      { status: 400 },
    );
  }

  const topping = await createTopping(result.data, auth.payload.id);
  if (!topping.success)
    return new Response(JSON.stringify(errorResponse(topping.error)), {
      status: 404,
    });

  return new Response(
    JSON.stringify(successResponse(safeSerialize(topping.data))),
    { status: 201 },
  );
};
