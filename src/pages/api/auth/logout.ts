export const prerender = false;
import type { APIRoute } from "astro";
import { successResponse } from "../../../lib/safeResponse";

export const POST: APIRoute = async () => {
  const headers = new Headers();
  headers.append(
    "Set-Cookie",
    "token=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0",
  );

  return new Response(JSON.stringify(successResponse(null)), {
    status: 200,
    headers,
  });
};
