export const prerender = false;
import type { APIRoute } from "astro";
import { errorResponse, successResponse } from "../../../../../lib/safeResponse";
import { verifyOrderPayment } from "../../../../../services/orderServices";
import { safeSerialize } from "../../../../../lib/serialize";
import { authMiddleware } from "../../../../../middlewares/authMiddleware";
import { roleMiddleware } from "../../../../../middlewares/rolMiddleware";

export const PATCH: APIRoute = async ({ request, params }) => {
  const auth = authMiddleware(request);
  if (!auth.valid) {
    return new Response(JSON.stringify(errorResponse("NO_AUTHORIZED")), {
      status: 401,
    });
  }
  if (!roleMiddleware(auth.payload, ["Administrador", "Mesero"])) {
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

  const updated = await verifyOrderPayment(id);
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
