export const prerender = false;
import type { APIRoute } from "astro";
import { authMiddleware } from "../../../middlewares/authMiddleware";
import { getCurrentAccount } from "../../../services/authServices";

export const GET: APIRoute = async ({ request }) => {
  const auth = authMiddleware(request);

  if (!auth.valid) {
    return new Response(JSON.stringify(auth), { status: 401 });
  }

  const result = await getCurrentAccount(auth.payload);

  if (!result.success) {
    return new Response(JSON.stringify(result), { status: 400 });
  }

  return new Response(JSON.stringify(result), { status: 200 });
};
