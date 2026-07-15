export const prerender = false;
import type { APIRoute } from "astro";
import { updateProductSchema } from "../../../schemas/productSchema";
import { errorResponse, successResponse } from "../../../lib/safeResponse";
import {
  getProductById,
  updateProduct,
  deleteProduct,
} from "../../../services/productServices";
import { safeSerialize } from "../../../lib/serialize";
import { authMiddleware } from "../../../middlewares/authMiddleware";
import { roleMiddleware } from "../../../middlewares/rolMiddleware";

export const GET: APIRoute = async ({ request, params }) => {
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

  return new Response(
    JSON.stringify(successResponse(safeSerialize(product))),
    { status: 200 },
  );
};

export const PATCH: APIRoute = async ({ request, params }) => {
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

  const id = Number(params.id);
  if (isNaN(id)) {
    return new Response(JSON.stringify(errorResponse("INVALID_ID")), {
      status: 400,
    });
  }

  const body = await request.json();

  if (body.vigenciaHasta === "") {
    body.vigenciaHasta = null;
  }

  if (typeof body.precio === "number") {
    body.precio = String(body.precio);
  }

  const result = updateProductSchema.safeParse(body);
  if (!result.success) {
    return new Response(
      JSON.stringify(errorResponse("VALIDATION_ERROR", result.error.issues)),
      { status: 400 },
    );
  }

  const data: Record<string, unknown> = {
    ...result.data,
    updateDate: new Date(),
    updateUserId: auth.payload.id,
  };
  const updated = await updateProduct(id, data);

  if (!updated.success) {
    return new Response(JSON.stringify(errorResponse(updated.error)), {
      status: 404,
    });
  }

  return new Response(
    JSON.stringify(successResponse(safeSerialize(updated.data))),
    { status: 200 },
  );
};

export const DELETE: APIRoute = async ({ request, params }) => {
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

  const id = Number(params.id);
  if (isNaN(id)) {
    return new Response(JSON.stringify(errorResponse("INVALID_ID")), {
      status: 400,
    });
  }

  const result = await deleteProduct(id);
  if (!result.success) {
    return new Response(JSON.stringify(errorResponse(result.error)), {
      status: 404,
    });
  }

  return new Response(
    JSON.stringify(successResponse(null)),
    { status: 200 },
  );
};
