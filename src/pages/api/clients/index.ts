export const prerender = false;
import type { APIRoute } from "astro";
import { createClientSchema } from "../../../schemas/clientSchema";
import { errorResponse, successResponse } from "../../../lib/safeResponse";
import { getClients, createClient } from "../../../services/clientsServices";
import { safeSerialize } from "../../../lib/serialize";
import { toClientDTO } from "../../../mappers/client.mapper";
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

  const clients = await getClients();
  const dtoClients = clients.map((c) => toClientDTO({ ...c, createDate: String(c.createDate) }));

  return new Response(
    JSON.stringify(successResponse(safeSerialize(dtoClients))),
    { status: 200 },
  );
};

export const POST: APIRoute = async ({ request }) => {
  const body = await request.json();

  const resultSchema = createClientSchema.safeParse(body);

  if (!resultSchema.success) {
    return new Response(
      JSON.stringify(
        errorResponse("VALIDATION_ERROR", resultSchema.error.issues),
      ),
      {
        status: 400,
      },
    );
  }

  const data = resultSchema.data;

  const result = await createClient(data, 1);

  return new Response(
    JSON.stringify(successResponse(safeSerialize(toClientDTO({
      ...result,
      createDate: String(result.createDate)
    })))),
    {
      status: 201,
    },
  );
};
