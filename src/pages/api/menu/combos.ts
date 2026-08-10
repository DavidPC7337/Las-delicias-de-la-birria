export const prerender = false;
import type { APIRoute } from "astro";
import { successResponse } from "../../../lib/safeResponse";
import { safeSerialize } from "../../../lib/serialize";
import { getCombos } from "../../../services/comboServices";

export const GET: APIRoute = async ({ url }) => {
  const sucursalId = Number(url.searchParams.get("sucursalId")) || undefined;
  const combos = await getCombos(sucursalId);

  const data = combos.map((c) => ({
    id: c.id,
    name: c.nombre,
    description: c.descripcion,
    price: c.precio,
    image: c.multimedia.find((m) => m.esPrincipal)?.urlRecurso ?? c.multimedia[0]?.urlRecurso ?? null,
    multimedia: c.multimedia.map((m) => ({ urlRecurso: m.urlRecurso, altText: m.altText })),
    detalles: c.detalles.map((d) => ({ nombreProducto: d.nombreProducto, cantidad: d.cantidad, idProducto: d.idProducto, precioProducto: d.precioProducto, toppingGroups: d.toppingGroups })),
  }));

  return new Response(JSON.stringify(successResponse(safeSerialize(data))), {
    status: 200,
  });
};
