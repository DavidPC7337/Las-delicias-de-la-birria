export const prerender = false;
import type { APIRoute } from "astro";
import { errorResponse, successResponse } from "../../../lib/safeResponse";
import { safeSerialize } from "../../../lib/serialize";
import { requireClient } from "../../../middlewares/requireAuth";
import { createReporteSchema } from "../../../schemas/reporteSchema";
import { createReporte, getMisReportes } from "../../../services/reporteServices";

const json = (body: unknown, status: number, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...headers },
  });

// Solo los reportes del cliente autenticado; el id sale del JWT, nunca de la URL.
export const GET: APIRoute = async ({ request }) => {
  const auth = await requireClient(request);
  if (auth instanceof Response) return auth;

  const reportes = await getMisReportes(auth.id);
  return json(successResponse(safeSerialize(reportes)), 200);
};

export const POST: APIRoute = async ({ request }) => {
  const auth = await requireClient(request);
  if (auth instanceof Response) return auth;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json(errorResponse("INVALID_JSON"), 400);
  }

  const parsed = createReporteSchema.safeParse(body);
  if (!parsed.success) {
    return json(errorResponse("VALIDATION_ERROR", parsed.error.issues), 400);
  }

  const result = await createReporte(auth.id, parsed.data);
  if (!result.success) {
    if (result.error === "RATE_LIMITED") {
      return json(
        errorResponse("RATE_LIMITED", { retryAfterSeconds: result.retryAfterSeconds }),
        429,
        { "Retry-After": String(result.retryAfterSeconds) },
      );
    }
    return json(errorResponse(result.error), 404);
  }

  return json(successResponse(safeSerialize(result.data)), 201);
};
