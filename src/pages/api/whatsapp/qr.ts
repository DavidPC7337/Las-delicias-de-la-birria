export const prerender = false;
import type { APIRoute } from "astro";
import { getWhatsAppService } from "../../../services/whatsappService";
import { successResponse } from "../../../lib/safeResponse";

export const GET: APIRoute = async () => {
  const service = getWhatsAppService();
  const status = service.getStatus();
  const businessPhone = service.getBusinessPhone();

  return new Response(
    JSON.stringify(successResponse({ status, businessPhone })),
    { status: 200, headers: { "Cache-Control": "no-cache" } },
  );
};
