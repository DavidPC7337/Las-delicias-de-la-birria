export const prerender = false;
import type { APIRoute } from "astro";
import { successResponse } from "../../../../lib/safeResponse";
import { requireAdmin } from "../../../../middlewares/requireAuth";
import { getPendientesCount } from "../../../../services/reporteServices";

export const GET: APIRoute = async ({ request }) => {
  const auth = await requireAdmin(request);
  if (auth instanceof Response) return auth;

  const total = await getPendientesCount();
  return new Response(JSON.stringify(successResponse({ total })), {
    status: 200,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
};
