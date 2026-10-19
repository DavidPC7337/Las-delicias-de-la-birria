export const prerender = false;
import type { APIRoute } from "astro";
import { errorResponse, successResponse } from "../../../../lib/safeResponse";
import { estimateDelivery } from "../../../../services/deliveryEstimateService";

// Público: el carrito lo consulta antes de confirmar, también para invitados.
// Solo expone los minutos, no la configuración ni el tamaño exacto de la cola.
export const GET: APIRoute = async ({ params }) => {
  const id = Number(params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return new Response(JSON.stringify(errorResponse("INVALID_ID")), {
      status: 400,
    });
  }

  const { minutosMin, minutosMax } = await estimateDelivery(id);

  return new Response(
    JSON.stringify(successResponse({ minutosMin, minutosMax })),
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
};
