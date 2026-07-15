export const prerender = false;
import type { APIRoute } from "astro";
import { updateEmpresaSchema } from "../../../schemas/empresaSchema";
import { errorResponse, successResponse } from "../../../lib/safeResponse";
import {
  getEmpresaById,
  updateEmpresa,
  deleteEmpresa,
} from "../../../services/empresaServices";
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

  const empresa = await getEmpresaById(id);
  if (!empresa) {
    return new Response(JSON.stringify(errorResponse("EMPRESA_NOT_FOUND")), {
      status: 404,
    });
  }

  return new Response(
    JSON.stringify(successResponse(safeSerialize(empresa))),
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
  const result = updateEmpresaSchema.safeParse(body);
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
  const updated = await updateEmpresa(id, data);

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

  const result = await deleteEmpresa(id);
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
