export const prerender = false;
import type { APIRoute } from "astro";
import { createEmpresaSchema } from "../../../schemas/empresaSchema";
import { errorResponse, successResponse } from "../../../lib/safeResponse";
import { getEmpresas, createEmpresa } from "../../../services/empresaServices";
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

  const empresas = await getEmpresas();

  return new Response(
    JSON.stringify(successResponse(safeSerialize(empresas))),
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
  const resultSchema = createEmpresaSchema.safeParse(body);

  if (!resultSchema.success) {
    return new Response(
      JSON.stringify(
        errorResponse("VALIDATION_ERROR", resultSchema.error.issues),
      ),
      { status: 400 },
    );
  }

  const data = resultSchema.data;
  const empresa = await createEmpresa(data, auth.payload.id);

  return new Response(
    JSON.stringify(successResponse(safeSerialize(empresa))),
    { status: 201 },
  );
};
