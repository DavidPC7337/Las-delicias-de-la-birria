export const prerender = false;
import type { APIRoute } from "astro";
import { updateOrderPaymentSchema } from "../../../../schemas/orderSchema";
import { errorResponse, successResponse } from "../../../../lib/safeResponse";
import { updateOrderPayment } from "../../../../services/orderServices";
import { safeSerialize } from "../../../../lib/serialize";

export const PATCH: APIRoute = async ({ request, params }) => {
  const id = Number(params.id);
  if (isNaN(id)) {
    return new Response(JSON.stringify(errorResponse("INVALID_ID")), {
      status: 400,
    });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify(errorResponse("INVALID_JSON")), {
      status: 400,
    });
  }

  const result = updateOrderPaymentSchema.safeParse(body);
  if (!result.success) {
    return new Response(
      JSON.stringify(errorResponse("VALIDATION_ERROR", result.error.issues)),
      { status: 400 },
    );
  }

  const { metodoPago, pagaCon } = result.data;
  const updated = await updateOrderPayment(id, metodoPago, pagaCon);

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
