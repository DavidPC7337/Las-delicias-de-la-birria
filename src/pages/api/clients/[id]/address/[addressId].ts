import type { APIRoute } from "astro";

import { authMiddleware } from "../../../../../middlewares/authMiddleware";
import { deleteAddress } from "../../../../../services/addressServices";

import {
  errorResponse,
  successResponse,
} from "../../../../../lib/safeResponse";

export const DELETE: APIRoute = async ({ request, params }) => {
  const auth = authMiddleware(request);

  if (!auth.valid) {
    return new Response(JSON.stringify(errorResponse(auth.error)), {
      status: 401,
    });
  }

  const clientId = Number(params.id);
  const addressId = Number(params.addressId);

  if (isNaN(clientId) || isNaN(addressId)) {
    return new Response(JSON.stringify(errorResponse("INVALID_PARAMS")), {
      status: 400,
    });
  }

  // 🔐 seguridad: solo el dueño puede borrar
  if (auth.payload.accountType === "client" && auth.payload.id !== clientId) {
    return new Response(JSON.stringify(errorResponse("FORBIDDEN")), {
      status: 403,
    });
  }

  const result = await deleteAddress(clientId, addressId);

  if (!result.success) {
    return new Response(JSON.stringify(errorResponse(result.error!)), {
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
