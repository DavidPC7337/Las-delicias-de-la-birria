export const prerender = false;
import type { APIRoute } from "astro";
import { createComboSchema } from "../../../schemas/comboSchemas";
import { errorResponse, successResponse } from "../../../lib/safeResponse";
import { getCombos, createCombo } from "../../../services/comboServices";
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
  if (!roleMiddleware(auth.payload, ["Administrador"])) {
    return new Response(JSON.stringify(errorResponse("FORBIDDEN")), {
      status: 403,
    });
  }

  const combos = await getCombos();

  return new Response(
    JSON.stringify(successResponse(safeSerialize(combos))),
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
  if (!roleMiddleware(auth.payload, ["Administrador"])) {
    return new Response(JSON.stringify(errorResponse("FORBIDDEN")), {
      status: 403,
    });
  }

  const body = await request.json();

  if (body.vigenciaHasta === "") {
    body.vigenciaHasta = null;
  }

  if (typeof body.precio === "number") {
    body.precio = String(body.precio);
  }

  const resultSchema = createComboSchema.safeParse(body);

  if (!resultSchema.success) {
    return new Response(
      JSON.stringify(
        errorResponse("VALIDATION_ERROR", resultSchema.error.issues),
      ),
      { status: 400 },
    );
  }

  const data = resultSchema.data;
  const combo = await createCombo({
    nombre: data.nombre,
    descripcion: data.descripcion,
    precio: typeof data.precio === "number" ? String(data.precio) : data.precio,
    vigenciaHasta: data.vigenciaHasta ?? null,
    multimedia: data.multimedia,
    detalles: data.detalles,
  }, auth.payload.id);

  return new Response(
    JSON.stringify(successResponse(safeSerialize(combo))),
    { status: 201 },
  );
};
