export const prerender = false;
import type { APIRoute } from "astro";
import { errorResponse, successResponse } from "../../../../lib/safeResponse";
import { safeSerialize } from "../../../../lib/serialize";
import { requireAdmin } from "../../../../middlewares/requireAuth";
import { reporteFiltersSchema } from "../../../../schemas/reporteSchema";
import { getReportesAdmin } from "../../../../services/reporteServices";

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

export const GET: APIRoute = async ({ request, url }) => {
  const auth = await requireAdmin(request);
  if (auth instanceof Response) return auth;

  const parsed = reporteFiltersSchema.safeParse({
    estado: url.searchParams.get("estado") || undefined,
    tipo: url.searchParams.get("tipo") || undefined,
  });
  if (!parsed.success) {
    return json(errorResponse("INVALID_FILTERS", parsed.error.issues), 400);
  }

  const reportes = await getReportesAdmin(parsed.data);
  return json(successResponse(safeSerialize(reportes)), 200);
};
