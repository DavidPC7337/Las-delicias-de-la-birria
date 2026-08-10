export const prerender = false;
import type { APIRoute } from "astro";
import { adminResetPasswordSchema } from "../../../../../schemas/userSchema";
import { resetPasswordForUser } from "../../../../../services/usersServices";
import { errorResponse, successResponse } from "../../../../../lib/safeResponse";
import { authMiddleware } from "../../../../../middlewares/authMiddleware";
import { roleMiddleware } from "../../../../../middlewares/rolMiddleware";
import type { AuthType } from "../../../../../types/authTypes";

export const POST: APIRoute = async ({ request, params }) => {
  const auth = authMiddleware(request);
  if (!auth.valid) {
    return new Response(JSON.stringify(errorResponse(auth.error)), {
      status: 401,
    });
  }

  const userAuth = auth.payload as AuthType;
  if (!roleMiddleware(userAuth, ["Administrador"])) {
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
  const result = adminResetPasswordSchema.safeParse(body);

  if (!result.success) {
    return new Response(JSON.stringify(errorResponse("VALIDATION_ERROR")), {
      status: 400,
    });
  }

  const updated = await resetPasswordForUser(id, result.data.passwordNueva);

  if (updated.success === false) {
    return new Response(JSON.stringify(errorResponse(updated.error ?? "UNKNOWN_ERROR")), {
      status: 400,
    });
  }

  return new Response(
    JSON.stringify(successResponse({ message: "PASSWORD_RESET" })),
    { status: 200 },
  );
};
