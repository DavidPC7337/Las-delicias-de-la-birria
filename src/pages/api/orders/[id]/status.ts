export const prerender = false;
import type { APIRoute } from "astro";
import { updateOrderStatusSchema } from "../../../../schemas/orderSchema";
import { errorResponse, successResponse } from "../../../../lib/safeResponse";
import { updateOrderStatus } from "../../../../services/orderServices";
import { safeSerialize } from "../../../../lib/serialize";
import { authMiddleware } from "../../../../middlewares/authMiddleware";
import { roleMiddleware } from "../../../../middlewares/rolMiddleware";

export const PATCH: APIRoute = async ({ request, params }) => {
  const auth = authMiddleware(request);
  if (!auth.valid) {
    return new Response(JSON.stringify(errorResponse("NO_AUTHORIZED")), {
      status: 401,
    });
  }
  if (!roleMiddleware(auth.payload, ["Administrador", "Mesero", "Cocinero Comida", "Cocinero Bebidas"])) {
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
  const result = updateOrderStatusSchema.safeParse(body);
  if (!result.success) {
    return new Response(
      JSON.stringify(errorResponse("VALIDATION_ERROR", result.error.issues)),
      { status: 400 },
    );
  }

  const updated = await updateOrderStatus(id, result.data.estadoOrden);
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
