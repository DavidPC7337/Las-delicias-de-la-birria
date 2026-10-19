export const prerender = false;
import type { APIRoute } from "astro";
import { authMiddleware } from "../../../../middlewares/authMiddleware";
import {
  changePrincipalAddress,
  createAddress,
  getAllAddresses,
} from "../../../../services/addressServices";
import { createAddressSchema } from "../../../../schemas/addressSchema";
import { errorResponse, successResponse } from "../../../../lib/safeResponse";

const SYSTEM_USER_ID = 1;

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
    return new Response(
      JSON.stringify(errorResponse("VALIDATION_ERROR", parsed.error.issues)),
      {
        status: 400,
      },
    );
  }

  // create_user_id / update_user_id apuntan a usuarios.id_usuario; un cliente
  // no es un usuario, así que se usa el usuario de sistema (igual que en el registro).
  const auditUserId =
    auth.payload.accountType === "client" ? SYSTEM_USER_ID : auth.payload.id;

  const result = await createAddress(idCliente, parsed.data, auditUserId);

  if (!result.success) {
    return new Response(JSON.stringify(errorResponse(result.error!)), {
      status: result.error === "CLIENT_NOT_FOUND" ? 404 : 500,
    });
  }

  return new Response(JSON.stringify(successResponse(result.data)), {
    status: 201,
  });
};

export const GET: APIRoute = async ({ request, params }) => {
  const auth = authMiddleware(request);

  const idCliente = Number(params.id);

  if (isNaN(idCliente)) {
    return new Response(JSON.stringify(errorResponse("INVALID_CLIENT_ID")), {
      status: 400,
    });
  }

  if (!auth.valid) {
    return new Response(JSON.stringify(errorResponse(auth.error)), {
      status: 400,
    });
  }

  if (auth.payload.accountType === "client" && auth.payload.id !== idCliente) {
    return new Response(JSON.stringify(errorResponse("FORBIDDEN")), {
      status: 403,
    });
  }

  const result = await getAllAddresses(idCliente);

  if (!result.success) {
    return new Response(JSON.stringify(errorResponse(result.error!)), {
      status: result.error === "CLIENT_NOT_FOUND" ? 404 : 400,
    });
  }

  return new Response(JSON.stringify(successResponse(result.data)), {
    status: 200,
  });
};

export const PATCH: APIRoute = async ({ params, request }) => {
  const auth = authMiddleware(request);

  const clientId = Number(params.id);

  if (Number.isNaN(clientId)) {
    return new Response(JSON.stringify(errorResponse("INVALID_CLIENT_ID")), {
      status: 400,
    });
  }

  if (!auth.valid) {
    return new Response(JSON.stringify(errorResponse(auth.error)), {
      status: 401,
    });
  }

  const { addressId } = await request.json();

  if (!addressId) {
    return new Response(JSON.stringify(errorResponse("ADDRESS_ID_REQUIRED")), {
      status: 400,
    });
  }

  const result = await changePrincipalAddress(clientId, Number(addressId));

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

  return new Response(JSON.stringify(successResponse(null)), { status: 200 });
};
