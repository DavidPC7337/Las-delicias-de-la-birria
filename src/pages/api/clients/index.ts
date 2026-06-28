import type { APIRoute } from "astro";
import { createClientSchema } from "../../../schemas/clientSchema";
import { errorResponse, successResponse } from "../../../lib/safeResponse";
import { createClient } from "../../../services/clientsServices";
import { safeSerialize } from "../../../lib/serialize";
import { toClientDTO } from "../../../mappers/client.mapper";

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
    JSON.stringify(successResponse(safeSerialize(toClientDTO(result)))),
    {
      status: 201,
    },
  );
};
