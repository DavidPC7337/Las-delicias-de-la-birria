export const prerender = false;
import type { APIRoute } from "astro";
import { updateOrderSchema } from "../../../../schemas/orderSchema";
import { errorResponse, successResponse } from "../../../../lib/safeResponse";
import {
  getOrderById,
  updateOrder,
  deleteOrder,
} from "../../../../services/orderServices";
import { safeSerialize } from "../../../../lib/serialize";
import { authMiddleware } from "../../../../middlewares/authMiddleware";
import { roleMiddleware } from "../../../../middlewares/rolMiddleware";

export const GET: APIRoute = async ({ request, params }) => {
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

  const order = await getOrderById(id);
  if (!order) {
    return new Response(JSON.stringify(errorResponse("ORDER_NOT_FOUND")), {
      status: 404,
    });
  }

  return new Response(
    JSON.stringify(successResponse(safeSerialize(order))),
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
  const result = updateOrderSchema.safeParse(body);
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
  const updated = await updateOrder(id, data);

  if (!updated.success) {
    return new Response(JSON.stringify(errorResponse(updated.error)), {
      status: updated.error === "ORDER_NOT_FOUND" ? 404 : 400,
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

  const result = await deleteOrder(id);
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
