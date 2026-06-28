import type { APIRoute } from "astro";

import { authMiddleware } from "../../../../middlewares/authMiddleware";
import { createAddress } from "../../../../services/addressServices";
import { createAddressSchema } from "../../../../schemas/addressSchema";

import { errorResponse, successResponse } from "../../../../lib/safeResponse";

export const POST: APIRoute = async ({ request, params }) => {
  const auth = authMiddleware(request);

  if (!auth.valid) {
    return new Response(JSON.stringify(errorResponse(auth.error)), {
      status: 401,
    });
  }

  const idCliente = Number(params.id);

  if (isNaN(idCliente)) {
    return new Response(JSON.stringify(errorResponse("INVALID_CLIENT_ID")), {
      status: 400,
    });
  }

  if (auth.payload.accountType === "client" && auth.payload.id !== idCliente) {
    return new Response(JSON.stringify(errorResponse("FORBIDDEN")), {
      status: 403,
    });
  }

  const body = await request.json();

  const parsed = createAddressSchema.safeParse(body);

  if (!parsed.success) {
    return new Response(JSON.stringify(errorResponse("VALIDATION_ERROR")), {
      status: 400,
    });
  }

  const result = await createAddress(idCliente, parsed.data, auth.payload.id);

  if (!result.success) {
    return new Response(JSON.stringify(errorResponse("UNKNOWN_ERROR")), {
      status: 400,
    });
  }

  return new Response(JSON.stringify(successResponse(result.data)), {
    status: 201,
  });
};
