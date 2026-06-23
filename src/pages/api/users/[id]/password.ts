import type { APIRoute } from "astro";
import { changePasswordSchema } from "../../../../schemas/userSchema";
import { updatePasswordForUser } from "../../../../services/usersServices";
import { errorResponse, successResponse } from "../../../../lib/safeResponse";

export const PATCH: APIRoute = async ({ request, params }) => {
  const id = Number(params.id);

  if (isNaN(id)) {
    return new Response(JSON.stringify(errorResponse("INVALID_ID")), {
      status: 400,
    });
  }

  const body = await request.json();
  const result = changePasswordSchema.safeParse(body);

  if (!result.success) {
    return new Response(JSON.stringify(errorResponse("VALIDATION_ERROR")), {
      status: 400,
    });
  }

  const updated = await updatePasswordForUser(id, result.data);

  if (updated.success === false) {
    return new Response(JSON.stringify(errorResponse(updated.error!)), {
      status: 400,
    });
  }

  return new Response(
    JSON.stringify(successResponse({ message: "PASSWORD_UPDATED" })),
    { status: 200 },
  );
};
