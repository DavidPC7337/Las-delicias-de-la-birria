import type { APIRoute } from "astro";
import { loginUser } from "../../../services/authServices";
import { loginSchema } from "../../../schemas/authSchema";
import { errorResponse } from "../../../lib/safeResponse";
import { successResponse } from "../../../lib/safeResponse";

export const POST: APIRoute = async ({ request }) => {
  const resultSchema = loginSchema.safeParse(await request.json());

  if (!resultSchema.success) {
    return new Response(JSON.stringify(errorResponse("VALIDATION_ERROR")), {
      status: 400,
    });
  }

  const { correo, password } = resultSchema.data;

  const result = await loginUser(correo, password);

  if (!result.success) {
    return new Response(JSON.stringify(errorResponse(result.error!)), {
      status: 401,
    });
  }

  return new Response(
    JSON.stringify(
      successResponse({
        token: result.token,
        user: result.user,
      }),
    ),
    { status: 200 },
  );
};
