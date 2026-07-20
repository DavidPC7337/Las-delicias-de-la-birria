export const prerender = false;
import type { APIRoute } from "astro";
import { registerSchema } from "../../../schemas/authSchema";
import { errorResponse, successResponse } from "../../../lib/safeResponse";
import { createClient } from "../../../services/clientsServices";
import { findClientByEmail } from "../../../repositories/clientRespository";
import { generateToken, getTokenMaxAge } from "../../../lib/jwt";
import { safeSerialize } from "../../../lib/serialize";
import { checkRateLimit, getClientIp } from "../../../services/rateLimiterService";
import { logger } from "../../../services/loggerService";

export const POST: APIRoute = async ({ request }) => {
  const clientIp = getClientIp(request);
  const rateLimitResult = checkRateLimit(`register:${clientIp}`, { maxRequests: 3, windowMs: 600_000 });

  if (!rateLimitResult.allowed) {
    logger.warn("Rate limit exceeded for register", { ip: clientIp });
    return new Response(
      JSON.stringify(errorResponse("TOO_MANY_REQUESTS", "Demasiados registros. Intenta de nuevo en 10 minutos.")),
      { status: 429, headers: { "Retry-After": "600" } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    logger.error("Invalid JSON in register body", { ip: clientIp });
    return new Response(JSON.stringify(errorResponse("INVALID_JSON")), { status: 400 });
  }

  const resultSchema = registerSchema.safeParse(body);

  if (!resultSchema.success) {
    logger.warn("Register validation failed", { issues: resultSchema.error.issues, ip: clientIp });
    return new Response(
      JSON.stringify(errorResponse("VALIDATION_ERROR", resultSchema.error.issues.map(i => ({ path: i.path, message: i.message })))),
      { status: 400 },
    );
  }

  const { confirmPassword: _, ...data } = resultSchema.data;

  const existing = await findClientByEmail(data.correo);
  if (existing) {
    logger.warn("Register duplicate email", { correo: data.correo, ip: clientIp });
    return new Response(
      JSON.stringify(errorResponse("DUPLICATE_EMAIL")),
      { status: 409 },
    );
  }

  const client = await createClient(data, 1);

  const token = generateToken({ id: client.idCliente, accountType: "client" });

  const isSecure = request.url.startsWith("https");
  const secureFlag = isSecure ? "; Secure" : "";
  const headers = new Headers();
  headers.append(
    "Set-Cookie",
    `token=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${getTokenMaxAge()}${secureFlag}`,
  );

  logger.info("Register successful", { clientId: client.idCliente, ip: clientIp });

  return new Response(
    JSON.stringify(
      successResponse(
        safeSerialize({
          user: {
            id: client.idCliente,
            nombre: client.nombre,
            correo: client.correo,
          },
        }),
      ),
    ),
    { status: 201, headers },
  );
};
