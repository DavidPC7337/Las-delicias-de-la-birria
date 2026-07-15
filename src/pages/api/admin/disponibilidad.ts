export const prerender = false;
import type { APIRoute } from "astro";
import { errorResponse, successResponse } from "../../../lib/safeResponse";
import { authMiddleware } from "../../../middlewares/authMiddleware";
import { roleMiddleware } from "../../../middlewares/rolMiddleware";
import { setProductDisponibilidad, getProductDisponibilidad } from "../../../services/productServices";
import { setComboDisponibilidad, getComboDisponibilidad } from "../../../services/comboServices";
import { setPromocionDisponibilidad, getPromocionDisponibilidad } from "../../../services/promocionServices";
import { setToppingDisponibilidad, getToppingDisponibilidad } from "../../../services/toppingServices";

const tipoMap = {
  producto: { set: setProductDisponibilidad, get: getProductDisponibilidad },
  combo: { set: setComboDisponibilidad, get: getComboDisponibilidad },
  promocion: { set: setPromocionDisponibilidad, get: getPromocionDisponibilidad },
  topping: { set: setToppingDisponibilidad, get: getToppingDisponibilidad },
} as const;

type Tipo = keyof typeof tipoMap;

const authenticate = async (request: Request) => {
  const auth = authMiddleware(request);
  if (!auth.valid) {
    return new Response(JSON.stringify(errorResponse(auth.error)), { status: 401 });
  }
  if (!roleMiddleware(auth.payload, ["Administrador"])) {
    return new Response(JSON.stringify(errorResponse("FORBIDDEN")), { status: 403 });
  }
  return auth;
};

export const GET: APIRoute = async ({ request, url }) => {
  const auth = await authenticate(request);
  if (auth instanceof Response) return auth;

  const tipo = url.searchParams.get("tipo") as Tipo;
  const id = Number(url.searchParams.get("id"));

  if (!tipo || !id) {
    return new Response(JSON.stringify(errorResponse("INVALID_PARAMS")), { status: 400 });
  }

  const entry = tipoMap[tipo];
  if (!entry) {
    return new Response(JSON.stringify(errorResponse("INVALID_TIPO")), { status: 400 });
  }

  const idSucursales = await entry.get(id);

  return new Response(
    JSON.stringify(successResponse({ idSucursales })),
    { status: 200 },
  );
};

export const PUT: APIRoute = async ({ request }) => {
  const auth = await authenticate(request);
  if (auth instanceof Response) return auth;

  const body = await request.json();
  const { tipo, id, idSucursales } = body as {
    tipo: Tipo;
    id: number;
    idSucursales: number[];
  };

  if (!tipo || !id || !Array.isArray(idSucursales) || idSucursales.some(s => s == null || isNaN(Number(s)))) {
    return new Response(
      JSON.stringify(errorResponse("INVALID_BODY")),
      { status: 400 },
    );
  }

  const entry = tipoMap[tipo];
  if (!entry) {
    return new Response(
      JSON.stringify(errorResponse("INVALID_TIPO")),
      { status: 400 },
    );
  }

  await entry.set(id, idSucursales, auth.payload.id);

  return new Response(
    JSON.stringify(successResponse({ message: "DISPONIBILIDAD_UPDATED" })),
    { status: 200 },
  );
};
