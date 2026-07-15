export const prerender = false;
import type { APIRoute } from "astro";
import { createPromocionSchema } from "../../../schemas/promocionSchema";
import { errorResponse, successResponse } from "../../../lib/safeResponse";
import { getPromociones, createPromocion } from "../../../services/promocionServices";
import { safeSerialize } from "../../../lib/serialize";
import { authMiddleware } from "../../../middlewares/authMiddleware";
import { roleMiddleware } from "../../../middlewares/rolMiddleware";

export const GET: APIRoute = async ({ url }) => {
  const sucursalId = Number(url.searchParams.get("sucursalId")) || undefined;
  const promociones = await getPromociones(true, sucursalId);

  const data = promociones.map((p) => ({
    id: p.id,
    nombre: p.nombre,
    descripcion: p.descripcion,
    tipoDescuento: p.tipoDescuento,
    valorDescuento: p.valorDescuento,
    precioCalculado: p.precioCalculado,
    vigenciaInicio: p.vigenciaInicio,
    vigenciaFin: p.vigenciaFin,
    image: p.multimedia.find((m) => m.esPrincipal)?.urlRecurso ?? p.multimedia[0]?.urlRecurso ?? null,
    multimedia: p.multimedia.map((m) => ({ urlRecurso: m.urlRecurso, altText: m.altText })),
    detalles: p.detalles,
  }));

  return new Response(JSON.stringify(successResponse(safeSerialize(data))), {
    status: 200,
  });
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

  if (typeof body.valorDescuento === "number") {
    body.valorDescuento = String(body.valorDescuento);
  }

  const resultSchema = createPromocionSchema.safeParse(body);

  if (!resultSchema.success) {
    return new Response(
      JSON.stringify(
        errorResponse("VALIDATION_ERROR", resultSchema.error.issues),
      ),
      { status: 400 },
    );
  }

  const data = resultSchema.data;
  const promo = await createPromocion(data, auth.payload.id);

  return new Response(
    JSON.stringify(successResponse(safeSerialize(promo))),
    { status: 201 },
  );
};
