export const prerender = false;
import type { APIRoute } from "astro";

import { authMiddleware } from "../../../../../middlewares/authMiddleware";
import { changePrincipalAddress } from "../../../../../services/addressServices";
import { z } from "zod";

const changePrincipalAddressSchema = z.object({ addressId: z.number().int().positive() });

import {
  errorResponse,
  successResponse,
} from "../../../../../lib/safeResponse";

export const PATCH: APIRoute = async ({ request, params }) => {
  const auth = authMiddleware(request);

  if (!auth.valid) {
    return new Response(JSON.stringify(errorResponse(auth.error ?? "NO_AUTHORIZED")), {
      status: 401,
    });
  }

  const clientId = Number(params.id);

  if (isNaN(clientId)) {
    return new Response(JSON.stringify(errorResponse("INVALID_CLIENT_ID")), {
      status: 400,
    });
  }

  if (auth.payload.accountType === "client" && auth.payload.id !== clientId) {
    return new Response(JSON.stringify(errorResponse("FORBIDDEN")), {
      status: 403,
    });
  }

  const body = await request.json();

  const parsed = changePrincipalAddressSchema.safeParse(body);

  if (!parsed.success) {
    return new Response(JSON.stringify(errorResponse("VALIDATION_ERROR")), {
      status: 400,
    });
  }

  const result = await changePrincipalAddress(clientId, parsed.data.addressId);

  if (!result.success) {
    return new Response(JSON.stringify(errorResponse(result.error ?? "UNKNOWN_ERROR")), {
      status:
        result.error === "ADDRESS_NOT_FOUND"
          ? 404
          : result.error === "ADDRESS_FORBIDDEN"
            ? 403
            : 400,
    });
  }

  return new Response(JSON.stringify(successResponse(null)), {
    status: 200,
  });
};
