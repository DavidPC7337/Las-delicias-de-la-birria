export const prerender = false;
import type { APIRoute } from "astro";
import { errorResponse, successResponse } from "../../../../lib/safeResponse";
import { safeSerialize } from "../../../../lib/serialize";
import { requireAdmin } from "../../../../middlewares/requireAuth";
import { reporteIdSchema, updateReporteSchema } from "../../../../schemas/reporteSchema";
import { getReporteDetailAdmin, updateReporteAdmin } from "../../../../services/reporteServices";

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

export const GET: APIRoute = async ({ request, params }) => {
  const auth = await requireAdmin(request);
  if (auth instanceof Response) return auth;

  const id = reporteIdSchema.safeParse(params.id);
  if (!id.success) return json(errorResponse("INVALID_ID"), 400);

  const reporte = await getReporteDetailAdmin(id.data);
  if (!reporte) return json(errorResponse("REPORTE_NOT_FOUND"), 404);

  return json(successResponse(safeSerialize(reporte)), 200);
};

export const PATCH: APIRoute = async ({ request, params }) => {
  const auth = await requireAdmin(request);
  if (auth instanceof Response) return auth;

  const id = reporteIdSchema.safeParse(params.id);
  if (!id.success) return json(errorResponse("INVALID_ID"), 400);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json(errorResponse("INVALID_JSON"), 400);
  }

  const parsed = updateReporteSchema.safeParse(body);
  if (!parsed.success) {
    return json(errorResponse("VALIDATION_ERROR", parsed.error.issues), 400);
  }

  const reporte = await updateReporteAdmin(id.data, auth.id, parsed.data);
  if (!reporte) return json(errorResponse("REPORTE_NOT_FOUND"), 404);

  return json(successResponse(safeSerialize(reporte)), 200);
};
