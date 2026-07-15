export const prerender = false;
import type { APIRoute } from "astro";
import { z } from "zod";
import { authMiddleware } from "../../../../middlewares/authMiddleware";
import { roleMiddleware } from "../../../../middlewares/rolMiddleware";
import { errorResponse, successResponse } from "../../../../lib/safeResponse";
import { updateClientStatusService } from "../../../../services/clientsServices";
import { toClientDTO } from "../../../../mappers/client.mapper";
import { safeSerialize } from "../../../../lib/serialize";

const statusSchema = z.object({
  estaActivo: z.boolean(),
});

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
  const result = statusSchema.safeParse(body);

  if (!result.success) {
    return new Response(
      JSON.stringify(errorResponse("VALIDATION_ERROR", result.error.issues)),
      { status: 400 },
    );
  }

  const updated = await updateClientStatusService(
    id,
    result.data.estaActivo,
    auth.payload.id,
  );

  if (!updated.success) {
    return new Response(JSON.stringify(errorResponse(updated.error)), {
      status: 404,
    });
  }

  const dto = toClientDTO(updated.data);

  return new Response(
    JSON.stringify(successResponse(safeSerialize(dto))),
    { status: 200 },
  );
};
