export const prerender = false;
import type { APIRoute } from "astro";
import { successResponse } from "../../lib/safeResponse";
import { safeSerialize } from "../../lib/serialize";
import { getProducts } from "../../services/productServices";

export const GET: APIRoute = async ({ url }) => {
  const sucursalId = Number(url.searchParams.get("sucursalId")) || undefined;
  const products = await getProducts(sucursalId);

  const grouped: Record<string, { id: number; name: string; description: string | null; price: string; image: string | null; multimedia: { urlRecurso: string; altText: string | null }[] }[]> = {};

  for (const p of products) {
    if (!grouped[p.nombreCategoria]) grouped[p.nombreCategoria] = [];
    grouped[p.nombreCategoria].push({
      id: p.id,
      name: p.nombre,
      description: p.descripcion,
      price: p.precio,
      image: p.imagen,
      multimedia: p.multimedia.map((m) => ({ urlRecurso: m.urlRecurso, altText: m.altText })),
    });
  }

  const data = Object.entries(grouped).map(([name, items]) => ({
    name,
    items,
  }));

  return new Response(JSON.stringify(successResponse(safeSerialize(data))), {
    status: 200,
  });
};
