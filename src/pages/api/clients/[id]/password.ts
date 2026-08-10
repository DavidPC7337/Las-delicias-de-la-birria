export const prerender = false;
import type { APIRoute } from "astro";
import { changeClientPasswordSchema } from "../../../../schemas/clientSchema";
import { updatePasswordForClient } from "../../../../services/clientsServices";
import { errorResponse, successResponse } from "../../../../lib/safeResponse";
import { authMiddleware } from "../../../../middlewares/authMiddleware";
import { roleMiddleware } from "../../../../middlewares/rolMiddleware";

export const PATCH: APIRoute = async ({ request, params }) => {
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

  const isAdmin = roleMiddleware(auth.payload, ["Administrador"]);
  const isOwnAccount =
    auth.payload.accountType === "client" && auth.payload.id === idCliente;

  if (!isAdmin && !isOwnAccount) {
    return new Response(JSON.stringify(errorResponse("FORBIDDEN")), {
      status: 403,
    });
  }

  const body = await request.json();
  const result = changeClientPasswordSchema.safeParse(body);

  if (!result.success) {
    return new Response(
      JSON.stringify(
        errorResponse("VALIDATION_ERROR", result.error.issues),
      ),
      {
        status: 400,
      },
    );
  }

  const updated = await updatePasswordForClient(idCliente, result.data);

  if (updated.success === false) {
    return new Response(
      JSON.stringify(errorResponse(updated.error ?? "UNKNOWN_ERROR")),
      {
        status: 400,
      },
    );
  }

  return new Response(
    JSON.stringify(successResponse({ message: "PASSWORD_UPDATED" })),
    { status: 200 },
  );
};
