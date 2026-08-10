export const prerender = false;
import type { APIRoute } from "astro";
import { authMiddleware } from "../../../../../../middlewares/authMiddleware";
import { roleMiddleware } from "../../../../../../middlewares/rolMiddleware";
import { updateItemStatus, cancelOrderItem } from "../../../../../../services/orderServices";
import { successResponse, errorResponse } from "../../../../../../lib/safeResponse";

export const PATCH: APIRoute = async ({ request, params }) => {
  const auth = authMiddleware(request);
  if (!auth.valid) {
    return new Response(JSON.stringify(errorResponse(auth.error)), { status: 401 });
  }

  if (!roleMiddleware(auth.payload, ["Administrador", "Cocinero Comida", "Cocinero Bebidas"])) {
    return new Response(JSON.stringify(errorResponse("FORBIDDEN")), { status: 403 });
  }

  const detalleId = Number(params.detalleId);
  if (isNaN(detalleId)) {
    return new Response(JSON.stringify(errorResponse("INVALID_DETALLE_ID")), { status: 400 });
  }

  const body = await request.json();
  const { estadoItem } = body;

  if (!["Pendiente", "En Preparacion", "Listo"].includes(estadoItem)) {
    return new Response(JSON.stringify(errorResponse("INVALID_STATUS")), { status: 400 });
  }

  const result = await updateItemStatus(detalleId, estadoItem, auth.payload.id);

  if (!result.success) {
    return new Response(JSON.stringify(errorResponse(result.error)), { status: 404 });
  }

  return new Response(JSON.stringify(successResponse(result.data)), { status: 200 });
};

export const DELETE: APIRoute = async ({ request, params }) => {
  const auth = authMiddleware(request);
  if (!auth.valid) {
    return new Response(JSON.stringify(errorResponse(auth.error)), { status: 401 });
  }

  if (!roleMiddleware(auth.payload, ["Administrador", "Mesero", "Cocinero Comida", "Cocinero Bebidas"])) {
    return new Response(JSON.stringify(errorResponse("FORBIDDEN")), { status: 403 });
  }

  const detalleId = Number(params.detalleId);
  if (isNaN(detalleId)) {
    return new Response(JSON.stringify(errorResponse("INVALID_DETALLE_ID")), { status: 400 });
  }

  const result = await cancelOrderItem(detalleId, auth.payload.id);

  if (!result.success) {
    const status = result.error === "ITEM_NOT_FOUND" || result.error === "ORDER_NOT_FOUND" ? 404 : 400;
    return new Response(JSON.stringify(errorResponse(result.error)), { status });
  }

  return new Response(JSON.stringify(successResponse(result.data)), { status: 200 });
};
