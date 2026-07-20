export const prerender = false;
import type { APIRoute } from "astro";
import { login } from "../../../services/authServices";
import { loginSchema } from "../../../schemas/authSchema";
import { errorResponse, successResponse } from "../../../lib/safeResponse";
import { getTokenMaxAge } from "../../../lib/jwt";
import {
  checkRateLimit,
  getClientIp,
} from "../../../services/rateLimiterService";
import { logger } from "../../../services/loggerService";

export const POST: APIRoute = async ({ request }) => {
  const clientIp = getClientIp(request);
  const rateLimitResult = checkRateLimit(`login:${clientIp}`, {
    maxRequests: 5,
    windowMs: 60_000,
  });

  if (!rateLimitResult.allowed) {
    logger.warn("Rate limit exceeded for login", { ip: clientIp });
    return new Response(
      JSON.stringify(
        errorResponse(
          "TOO_MANY_REQUESTS",
          "Demasiados intentos. Intenta de nuevo en un minuto.",
        ),
      ),
      { status: 429, headers: { "Retry-After": "60" } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    logger.error("Invalid JSON in login body", { ip: clientIp });
    return new Response(JSON.stringify(errorResponse("INVALID_JSON")), {
      status: 400,
    });
  }

  const resultSchema = loginSchema.safeParse(body);

  if (!resultSchema.success) {
    logger.warn("Login validation failed", {
      issues: resultSchema.error.issues,
      ip: clientIp,
    });
    return new Response(
      JSON.stringify(
        errorResponse(
          "VALIDATION_ERROR",
          resultSchema.error.issues.map((i) => ({
            path: i.path,
            message: i.message,
          })),
        ),
      ),
      { status: 400 },
    );
  }

  const { correo, password } = resultSchema.data;
  const result = await login(correo, password);

  if (!result.success) {
    logger.warn("Login failed", { error: result.error, ip: clientIp });
    return new Response(JSON.stringify(errorResponse(result.error!)));
  }

  logger.info("Login successful", { ip: clientIp });

  const proto = request.headers.get("x-forwarded-proto");
  const isSecure = proto === "https" || request.url.startsWith("https");
  const secureFlag = isSecure ? "; Secure" : "";
  const headers = new Headers();
  headers.append(
    "Set-Cookie",
    `token=${result.token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${getTokenMaxAge()}${secureFlag}`,
  );

  return new Response(
    JSON.stringify(
      successResponse({
        user: result.user,
      }),
    ),
    { status: 200, headers },
  );
};
