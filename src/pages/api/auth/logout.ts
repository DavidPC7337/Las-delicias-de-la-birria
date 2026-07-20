export const prerender = false;
import type { APIRoute } from "astro";
import { successResponse } from "../../../lib/safeResponse";

export const POST: APIRoute = async ({ request }) => {
  const proto = request.headers.get("x-forwarded-proto");
  const isSecure = proto === "https" || request.url.startsWith("https");
  const secureFlag = isSecure ? "; Secure" : "";

  const headers = new Headers();
  headers.append(
    "Set-Cookie",
    `token=deleted; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${secureFlag}`,
  );
  headers.append("Content-Type", "application/json");

  return new Response(JSON.stringify(successResponse(null)), {
    status: 200,
    headers,
  });
};
