export const prerender = false;
import type { APIRoute } from "astro";
import { createProductSchema } from "../../../schemas/productSchema";
import { errorResponse, successResponse } from "../../../lib/safeResponse";
import { getProducts, createProduct } from "../../../services/productServices";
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

  const products = await getProducts();

  return new Response(
    JSON.stringify(successResponse(safeSerialize(products))),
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

  const resultSchema = createProductSchema.safeParse(body);

  if (!resultSchema.success) {
    return new Response(
      JSON.stringify(
        errorResponse("VALIDATION_ERROR", resultSchema.error.issues),
      ),
      { status: 400 },
    );
  }

  const data = resultSchema.data;
  const product = await createProduct({
    ...data,
    vigenciaHasta: data.vigenciaHasta ?? null,
  }, auth.payload.id);

  return new Response(
    JSON.stringify(successResponse(safeSerialize(product))),
    { status: 201 },
  );
};
