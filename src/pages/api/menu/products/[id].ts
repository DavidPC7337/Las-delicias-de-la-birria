export const prerender = false;
import type { APIRoute } from "astro";
import { errorResponse, successResponse } from "../../../../lib/safeResponse";
import { safeSerialize } from "../../../../lib/serialize";
import { getProductById } from "../../../../services/productServices";
import { getGruposByProduct } from "../../../../services/toppingServices";

export const GET: APIRoute = async ({ params }) => {
  const id = Number(params.id);
  if (isNaN(id)) {
    return new Response(JSON.stringify(errorResponse("INVALID_ID")), {
      status: 400,
    });
  }

  const product = await getProductById(id);
  if (!product) {
    return new Response(JSON.stringify(errorResponse("PRODUCT_NOT_FOUND")), {
      status: 404,
    });
  }

  const toppingGroups = await getGruposByProduct(id);

  const data = safeSerialize({
    ...product,
    toppingGroups,
  });

  return new Response(JSON.stringify(successResponse(data)), {
    status: 200,
  });
};
