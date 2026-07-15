export const prerender = false;
import type { APIRoute } from "astro";
import { authMiddleware } from "../../../middlewares/authMiddleware";
import { getCurrentAccount } from "../../../services/authServices";
import { successResponse } from "../../../lib/safeResponse";

export const GET: APIRoute = async ({ request }) => {
  const auth = authMiddleware(request);

  if (!auth.valid) {
    return new Response(
      JSON.stringify(successResponse({ authenticated: false })),
      { status: 200 },
    );
  }

  const result = await getCurrentAccount(auth.payload);

  if (!result.success) {
    return new Response(
      JSON.stringify(successResponse({ authenticated: false })),
      { status: 200 },
    );
  }

  return new Response(
    JSON.stringify(
      successResponse({
        authenticated: true,
        accountType: auth.payload.accountType,
        id: auth.payload.id,
        rol: "rol" in auth.payload ? auth.payload.rol : undefined,
        user: result.data,
      }),
    ),
    { status: 200 },
  );
};
