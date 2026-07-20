export const prerender = false;
import type { APIRoute } from "astro";
import { updatePromocionSchema } from "../../../schemas/promocionSchema";
import { errorResponse, successResponse } from "../../../lib/safeResponse";
import {
  getPromocionById,
  updatePromocion,
  deletePromocion,
} from "../../../services/promocionServices";
import { safeSerialize } from "../../../lib/serialize";
import { authMiddleware } from "../../../middlewares/authMiddleware";
import { roleMiddleware } from "../../../middlewares/rolMiddleware";

export const GET: APIRoute = async ({ request, params }) => {
  const id = Number(params.id);
  if (isNaN(id)) {
    return new Response(JSON.stringify(errorResponse("INVALID_ID")), {
      status: 400,
    });
  }

  const promo = await getPromocionById(id);
  if (!promo) {
    return new Response(JSON.stringify(errorResponse("PROMOCION_NOT_FOUND")), {
      status: 404,
    });
  }

  return new Response(
    JSON.stringify(successResponse(safeSerialize(promo))),
    { status: 200 },
  );
};

export const PATCH: APIRoute = async ({ request, params }) => {
  const auth = authMiddleware(request);
  if (!auth.valid) {
    return new Response(JSON.stringify(errorResponse("NO_AUTHORIZED")), {
      status: 401,
    });
  }
  if (!roleMiddleware(auth.payload, ["Administrador"])) {
    return new Response(JSON.stringify(errorResponse("FORBIDDEN")), {
      status: 403,
    });
  }

  const id = Number(params.id);
  if (isNaN(id)) {
    return new Response(JSON.stringify(errorResponse("INVALID_ID")), {
      status: 400,
    });
  }

  const body = await request.json();

  if (body.vigenciaInicio === "" || body.vigenciaInicio === "null") body.vigenciaInicio = null;
  if (body.vigenciaFin === "" || body.vigenciaFin === "null") body.vigenciaFin = null;

  if (typeof body.valorDescuento === "number") {
    body.valorDescuento = String(body.valorDescuento);
  }

  const result = updatePromocionSchema.safeParse(body);
  if (!result.success) {
    return new Response(
      JSON.stringify(errorResponse("VALIDATION_ERROR", result.error.issues)),
      { status: 400 },
    );
  }

  const data: Record<string, unknown> = {
    ...result.data,
    updateDate: new Date(),
    updateUserId: auth.payload.id,
  };
  const updated = await updatePromocion(id, data);

  if (!updated.success) {
    return new Response(JSON.stringify(errorResponse(updated.error)), {
      status: 404,
    });
  }

  return new Response(
    JSON.stringify(successResponse(safeSerialize(updated.data))),
    { status: 200 },
  );
};

export const DELETE: APIRoute = async ({ request, params }) => {
  const auth = authMiddleware(request);
  if (!auth.valid) {
    return new Response(JSON.stringify(errorResponse("NO_AUTHORIZED")), {
      status: 401,
    });
  }
  if (!roleMiddleware(auth.payload, ["Administrador"])) {
    return new Response(JSON.stringify(errorResponse("FORBIDDEN")), {
      status: 403,
    });
  }

  const id = Number(params.id);
  if (isNaN(id)) {
    return new Response(JSON.stringify(errorResponse("INVALID_ID")), {
      status: 400,
    });
  }

  const result = await deletePromocion(id);
  if (!result.success) {
    return new Response(JSON.stringify(errorResponse(result.error)), {
      status: 404,
    });
  }

  return new Response(
    JSON.stringify(successResponse(null)),
    { status: 200 },
  );
};
