export const prerender = false;
import type { APIRoute } from "astro";
import { createSucursalSchema } from "../../../schemas/sucursalSchema";
import { errorResponse, successResponse } from "../../../lib/safeResponse";
import { getSucursales, createSucursal } from "../../../services/sucursalServices";
import { safeSerialize } from "../../../lib/serialize";
import { authMiddleware } from "../../../middlewares/authMiddleware";
import { roleMiddleware } from "../../../middlewares/rolMiddleware";

export const GET: APIRoute = async ({ request, url }) => {
  const isPublic = url.searchParams.get("tipo") === "public";

  if (isPublic) {
    const sucursales = await getSucursales();
    const data = sucursales
      .filter((s) => s.estaActiva)
      .map((s) => ({ id: s.idSucursal, nombre: s.nombre }));
    return new Response(JSON.stringify(successResponse(data)), { status: 200 });
  }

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

  const sucursales = await getSucursales();

  return new Response(
    JSON.stringify(successResponse(safeSerialize(sucursales))),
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
  const resultSchema = createSucursalSchema.safeParse(body);

  if (!resultSchema.success) {
    return new Response(
      JSON.stringify(
        errorResponse("VALIDATION_ERROR", resultSchema.error.issues),
      ),
      { status: 400 },
    );
  }

  const data = resultSchema.data;
  try {
    const sucursal = await createSucursal(data, auth.payload.id);
    return new Response(
      JSON.stringify(successResponse(safeSerialize(sucursal))),
      { status: 201 },
    );
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    const cause = err instanceof Error && err.cause ? String(err.cause) : "";
    console.error("Error creando sucursal:", msg, cause, JSON.stringify(data));
    return new Response(
      JSON.stringify(errorResponse("DB_ERROR")),
      { status: 500 },
    );
  }
};
