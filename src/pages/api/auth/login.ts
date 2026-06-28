import type { APIRoute } from "astro";
import { login } from "../../../services/authServices";
import { loginSchema } from "../../../schemas/authSchema";
import { errorResponse } from "../../../lib/safeResponse";
import { successResponse } from "../../../lib/safeResponse";
import { error } from "node:console";

export const POST: APIRoute = async ({ request }) => {
  const resultSchema = loginSchema.safeParse(await request.json());

  if (!resultSchema.success) {
    console.log(resultSchema.error.issues);
    return new Response(
      JSON.stringify(
        errorResponse("VALIDATION_ERROR", resultSchema.error.issues),
      ),
      {
        status: 400,
      },
    );
  }

  const { correo, password } = resultSchema.data;

  const result = await login(correo, password);

  if (!result.success) {
    return new Response(JSON.stringify(errorResponse(result.error!)));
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
