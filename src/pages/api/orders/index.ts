export const prerender = false;
import type { APIRoute } from "astro";
import { createOrderSchema } from "../../../schemas/orderSchema";
import { errorResponse, successResponse } from "../../../lib/safeResponse";
import { getOrders, getOrdersByClientId, createOrder, resolveOrderAddress } from "../../../services/orderServices";
import { safeSerialize } from "../../../lib/serialize";
import { authMiddleware } from "../../../middlewares/authMiddleware";
import { roleMiddleware } from "../../../middlewares/rolMiddleware";
import { checkIdempotency, setIdempotencyKey } from "../../../services/idempotencyService";
import { checkRateLimit, getClientIp } from "../../../services/rateLimiterService";
import { logger } from "../../../services/loggerService";

export const GET: APIRoute = async ({ request }) => {
  const auth = authMiddleware(request);
  if (!auth.valid) {
    logger.warn("Unauthorized order list access", { ip: getClientIp(request) });
    return new Response(JSON.stringify(errorResponse("NO_AUTHORIZED")), {
      status: 401,
    });
  }

  if (auth.payload.accountType === "client") {
    logger.info("Fetching orders by client", { clientId: auth.payload.id });
    const orders = await getOrdersByClientId(auth.payload.id);
    return new Response(
      JSON.stringify(successResponse(safeSerialize(orders))),
      { status: 200 },
    );
  }

  if (!roleMiddleware(auth.payload, ["Administrador", "Mesero", "Cocinero Comida", "Cocinero Bebidas"])) {
    logger.warn("Forbidden order list access", { userId: auth.payload.id, role: auth.payload.rol });
    return new Response(JSON.stringify(errorResponse("FORBIDDEN")), {
      status: 403,
    });
  }

  const orders = await getOrders();

  return new Response(
    JSON.stringify(successResponse(safeSerialize(orders))),
    { status: 200 },
  );
};

export const POST: APIRoute = async ({ request }) => {
  const clientIp = getClientIp(request);
  const rateLimitResult = checkRateLimit(`order:${clientIp}`, { maxRequests: 10, windowMs: 60_000 });

  if (!rateLimitResult.allowed) {
    logger.warn("Rate limit exceeded for authenticated order", { ip: clientIp });
    return new Response(
      JSON.stringify(errorResponse("TOO_MANY_REQUESTS", "Demasiados pedidos. Intenta de nuevo en un minuto.")),
      { status: 429, headers: { "Retry-After": "60" } },
    );
  }

  const idempotencyKey = request.headers.get("Idempotency-Key");
  if (idempotencyKey) {
    const existing = checkIdempotency(idempotencyKey);
    if (existing.duplicate) {
      logger.info("Idempotency hit for order", { key: idempotencyKey, ip: clientIp });
      return new Response(JSON.stringify(existing.response), { status: existing.status });
    }
  }

  const auth = authMiddleware(request);
  if (!auth.valid) {
    logger.warn("Unauthorized order creation", { ip: clientIp });
    return new Response(JSON.stringify(errorResponse("NO_AUTHORIZED")), {
      status: 401,
    });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    logger.error("Invalid JSON in order body", { ip: clientIp, userId: auth.payload.id });
    return new Response(JSON.stringify(errorResponse("INVALID_JSON")), { status: 400 });
  }

  const resultSchema = createOrderSchema.safeParse(body);

  if (!resultSchema.success) {
    logger.warn("Order validation failed", { issues: resultSchema.error.issues, userId: auth.payload.id });
    const response = errorResponse("VALIDATION_ERROR", resultSchema.error.issues);
    if (idempotencyKey) setIdempotencyKey(idempotencyKey, 400, response);
    return new Response(JSON.stringify(response), { status: 400 });
  }

  const data = resultSchema.data;
  const reject = (status: number, error: string) => {
    const response = errorResponse(error);
    if (idempotencyKey) setIdempotencyKey(idempotencyKey, status, response);
    return new Response(JSON.stringify(response), { status });
  };

  // Un cliente solo pide a su nombre: el id sale del JWT. El personal que toma
  // pedidos para un cliente debe ser Administrador o Mesero e indicar el cliente.
  let idCliente: number;
  if (auth.payload.accountType === "client") {
    if (data.idCliente !== undefined && data.idCliente !== auth.payload.id) {
      logger.warn("Client tried to order for another client", { userId: auth.payload.id, idCliente: data.idCliente });
      return reject(403, "FORBIDDEN");
    }
    idCliente = auth.payload.id;
  } else {
    if (!roleMiddleware(auth.payload, ["Administrador", "Mesero"])) {
      logger.warn("Forbidden order creation", { userId: auth.payload.id, role: auth.payload.rol });
      return reject(403, "FORBIDDEN");
    }
    if (data.idCliente === undefined) return reject(400, "CLIENT_REQUIRED");
    idCliente = data.idCliente;
  }

  const address = await resolveOrderAddress(idCliente, data.tipoEntrega, data.idDireccion);
  if (!address.ok) {
    logger.warn("Order address rejected", { userId: auth.payload.id, idCliente, error: address.error });
    return reject(400, address.error);
  }

  const userId = auth.payload.accountType === "client" ? 1 : auth.payload.id;

  let order: Record<string, unknown>;
  try {
    order = await createOrder(
      { ...data, idCliente, idDireccion: address.idDireccion, direccion: address.snapshot },
      userId,
    );
  } catch (e: unknown) {
    const error = e as Error;
    logger.error("Order creation failed", { error: error.message, stack: error.stack, userId: auth.payload.id, ip: clientIp });
    const response = errorResponse("INTERNAL_ERROR", "Error al crear el pedido. Intenta de nuevo.");
    if (idempotencyKey) setIdempotencyKey(idempotencyKey, 500, response);
    return new Response(JSON.stringify(response), { status: 500 });
  }

  logger.info("Order created", { orderId: order.id, userId: auth.payload.id, ip: clientIp });

  const response = successResponse(safeSerialize(order));
  if (idempotencyKey) setIdempotencyKey(idempotencyKey, 201, response);
  return new Response(JSON.stringify(response), { status: 201 });
};
