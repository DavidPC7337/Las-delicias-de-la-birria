import type { APIRoute } from "astro";
import { createOrderSchema } from "../../../schemas/orderSchema";
import { errorResponse, successResponse } from "../../../lib/safeResponse";
import { getOrders, getOrdersByClientId, createOrder } from "../../../services/orderServices";
import { safeSerialize } from "../../../lib/serialize";
import { authMiddleware } from "../../../middlewares/authMiddleware";
import { roleMiddleware } from "../../../middlewares/rolMiddleware";

export const GET: APIRoute = async ({ request }) => {
  const auth = authMiddleware(request);
  if (!auth.valid) {
    return new Response(JSON.stringify(errorResponse("NO_AUTHORIZED")), {
      status: 401,
    });
  }

  if (auth.payload.accountType === "client") {
    const orders = await getOrdersByClientId(auth.payload.id);
    return new Response(
      JSON.stringify(successResponse(safeSerialize(orders))),
      { status: 200 },
    );
  }

  if (!roleMiddleware(auth.payload, ["Administrador", "Repartidor", "Mesero"])) {
    return new Response(JSON.stringify(errorResponse("FORBIDDEN")), {
      status: 403,
    });
  }

  const orders = await getOrders();

  return new Response(
    JSON.stringify(successResponse(safeSerialize(orders))),
    { status: 200 },
  );
};

export const POST: APIRoute = async ({ request }) => {
  const auth = authMiddleware(request);
  if (!auth.valid) {
    return new Response(JSON.stringify(errorResponse("NO_AUTHORIZED")), {
      status: 401,
    });
  }

  const body = await request.json();
  const resultSchema = createOrderSchema.safeParse(body);

  if (!resultSchema.success) {
    return new Response(
      JSON.stringify(
        errorResponse("VALIDATION_ERROR", resultSchema.error.issues),
      ),
      { status: 400 },
    );
  }

  const data = resultSchema.data;
  const userId = auth.payload.accountType === "client" ? 1 : auth.payload.id;
  const order = await createOrder(data, userId);

  return new Response(
    JSON.stringify(successResponse(safeSerialize(order))),
    { status: 201 },
  );
};
