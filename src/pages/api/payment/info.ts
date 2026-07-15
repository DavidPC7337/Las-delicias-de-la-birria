export const prerender = false;
import type { APIRoute } from "astro";
import { successResponse } from "../../../lib/safeResponse";

export const GET: APIRoute = async () => {
  const clabe = import.meta.env.BANK_CLABE || "";
  const banco = import.meta.env.BANK_NAME || "";
  const whatsappPhone = import.meta.env.WHATSAPP_BUSINESS_PHONE || "";

  return new Response(
    JSON.stringify(
      successResponse({ clabe, banco, whatsappPhone }),
    ),
    { status: 200 },
  );
};
