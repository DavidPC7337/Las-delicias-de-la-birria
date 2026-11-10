export const prerender = false;
import type { APIRoute } from "astro";
import { errorResponse, successResponse } from "../../../lib/safeResponse";
import { createOrder, toAddressSnapshot, type AddressSnapshot } from "../../../services/orderServices";
import { insertClient } from "../../../repositories/clientRespository";
import { insertAddress } from "../../../repositories/addressRepository";
import { safeSerialize } from "../../../lib/serialize";
import { guestOrderSchema } from "../../../schemas/orderSchema";
import { checkIdempotency, setIdempotencyKey } from "../../../services/idempotencyService";
import { checkRateLimit, getClientIp } from "../../../services/rateLimiterService";
import { logger } from "../../../services/loggerService";
import bcrypt from "bcrypt";

export const POST: APIRoute = async ({ request }) => {
  const clientIp = getClientIp(request);
  const rateLimitResult = checkRateLimit(`guest-order:${clientIp}`, { maxRequests: 5, windowMs: 60_000 });

  if (!rateLimitResult.allowed) {
    logger.warn("Rate limit exceeded for guest order", { ip: clientIp });
    return new Response(
      JSON.stringify(errorResponse("TOO_MANY_REQUESTS", "Demasiados pedidos. Intenta de nuevo en un minuto.")),
      { status: 429, headers: { "Retry-After": "60" } },
    );
  }

  const idempotencyKey = request.headers.get("Idempotency-Key");
  if (idempotencyKey) {
    const existing = checkIdempotency(idempotencyKey);
    if (existing.duplicate) {
      logger.info("Idempotency hit for guest order", { key: idempotencyKey });
      return new Response(JSON.stringify(existing.response), { status: existing.status });
    }
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    logger.error("Invalid JSON in guest order body", { ip: clientIp });
    return new Response(JSON.stringify(errorResponse("INVALID_JSON")), { status: 400 });
  }

  const resultSchema = guestOrderSchema.safeParse(body);
  if (!resultSchema.success) {
    logger.warn("Guest order validation failed", { issues: resultSchema.error.issues, ip: clientIp });
    const response = errorResponse("VALIDATION_ERROR", resultSchema.error.issues);
    if (idempotencyKey) setIdempotencyKey(idempotencyKey, 400, response);
    return new Response(JSON.stringify(response), { status: 400 });
  }

  const { items, tipoEntrega, idSucursal, nombre, telefono, numeroComensales, direccion } =
    resultSchema.data;

  const guestNombre = nombre.trim();
  let guestTelefono = telefono.trim().replace(/[^0-9]/g, "");
  if (!guestTelefono.startsWith("52") && guestTelefono.length === 10) {
    guestTelefono = `52${guestTelefono}`;
  }
  const guestEmail = `invitado_${Date.now()}_${Math.random().toString(36).substring(2, 6)}@temp.com`;
  const tempPassword = await bcrypt.hash(Math.random().toString(36), 10);

  logger.info("Creating guest client", { nombre: guestNombre, telefono: guestTelefono });

  const guestClient = await insertClient({
    nombre: guestNombre,
    apellidoPaterno: "G",
    telefono: guestTelefono,
    correo: guestEmail,
    passwordHash: tempPassword,
    estaActivo: true,
    createUserId: 1,
    updateUserId: 1,
  });

  let idDireccion = null;
  let direccionSnapshot: AddressSnapshot | undefined;
  if (direccion?.calle && direccion?.numeroExterior) {
    const addr = await insertAddress({
      idCliente: guestClient.idCliente,
      aliasDireccion: "Entrega",
      calle: direccion.calle,
      numeroExterior: direccion.numeroExterior,
      numeroInterior: direccion.numeroInterior,
      colonia: direccion.colonia || "",
      codigoPostal: direccion.codigoPostal || "",
      esPrincipal: true,
      createUserId: 1,
      updateUserId: 1,
    });
    if (addr) {
      idDireccion = addr.idDireccion;
      direccionSnapshot = toAddressSnapshot(addr);
    }
  }

  let idPromocion = null;
  const guestOrderItems: {
    idProducto: number | null;
    idCombo: number | null;
    cantidad: number;
    precioUnitario: number;
    toppings: { idTopping: number; cantidad: number; precioUnitario: number }[];
    isPromo: boolean;
    id: number;
  }[] = [];

  for (const item of items) {
    if (item.isPromo) {
      idPromocion = Number(item.id);
      if (item.detalles && item.detalles.length > 0) {
        const promoPrice = Number(item.price) || 0;
        const totalIndiv = item.detalles.reduce((s, d) => s + (Number(d.precioProducto) || 0) * (Number(d.cantidad) || 1), 0);
        for (const d of item.detalles) {
          const qty = Number(d.cantidad) || 1;
          const distPrice = totalIndiv > 0 ? Math.round((promoPrice * ((Number(d.precioProducto) || 0) * qty / totalIndiv)) * 100) / 100 : Math.round((promoPrice / item.detalles.length) * 100) / 100;
          guestOrderItems.push({
            idProducto: d.idProducto || null,
            idCombo: d.idCombo || null,
            cantidad: qty,
            precioUnitario: distPrice,
            toppings: (d.toppings || []).map((t) => ({
              idTopping: t.idTopping,
              cantidad: 1,
              precioUnitario: t.precioExtra || 0,
            })),
            isPromo: true,
            id: item.id,
          });
        }
      } else {
        guestOrderItems.push({
          idProducto: null,
          idCombo: null,
          cantidad: item.quantity,
          precioUnitario: item.price,
          toppings: (item.selectedToppings || []).map((t) => ({
            idTopping: t.idTopping,
            cantidad: 1,
            precioUnitario: t.precioExtra || 0,
          })),
          isPromo: true,
          id: item.id,
        });
      }
    } else if (item.isCombo) {
      if (item.detalles && item.detalles.length > 0) {
        const bundlePrice = Number(item.price) || 0;
        const totalIndiv = item.detalles.reduce((s, d) => s + (Number(d.precioProducto) || 0) * (Number(d.cantidad) || 1), 0);
        for (const d of item.detalles) {
          const qty = Number(d.cantidad) || 1;
          const distPrice = totalIndiv > 0 ? Math.round((bundlePrice * ((Number(d.precioProducto) || 0) * qty / totalIndiv)) * 100) / 100 : Math.round((bundlePrice / item.detalles.length) * 100) / 100;
          guestOrderItems.push({
            idProducto: d.idProducto || null,
            idCombo: d.idCombo || null,
            cantidad: qty,
            precioUnitario: distPrice,
            toppings: (d.toppings || []).map((t) => ({
              idTopping: t.idTopping,
              cantidad: 1,
              precioUnitario: t.precioExtra || 0,
            })),
            isPromo: false,
            id: item.id,
          });
        }
      } else {
        guestOrderItems.push({
          idProducto: null,
          idCombo: item.id,
          cantidad: item.quantity,
          precioUnitario: item.price,
          toppings: (item.selectedToppings || []).map((t) => ({
            idTopping: t.idTopping,
            cantidad: 1,
            precioUnitario: t.precioExtra || 0,
          })),
          isPromo: false,
          id: item.id,
        });
      }
    } else {
      guestOrderItems.push({
        idProducto: item.id,
        idCombo: null,
        cantidad: item.quantity,
        precioUnitario: item.price,
        toppings: (item.selectedToppings || []).map((t) => ({
          idTopping: t.idTopping,
          cantidad: 1,
          precioUnitario: t.precioExtra || 0,
        })),
        isPromo: false,
        id: item.id,
      });
    }
  }

  const orderData = {
    idSucursal,
    idCliente: guestClient.idCliente,
    idDireccion,
    direccion: direccionSnapshot,
    tipoEntrega,
    numeroComensales,
    detalles: guestOrderItems.map((item) => {
      if (item.isPromo) {
        idPromocion = Number(item.id);
      }
      return {
        idProducto: item.idCombo != null ? null : item.idProducto,
        idCombo: item.idCombo ?? null,
        cantidad: item.cantidad,
        precioUnitario: item.precioUnitario,
        toppings: item.toppings,
      };
    }),
    ...(idPromocion ? { idPromocion } : {}),
  };

  let order: Record<string, unknown>;
  try {
    order = await createOrder(orderData, 1);
  } catch (e: unknown) {
    const error = e as Error;
    logger.error("Guest order creation failed", { error: error.message, stack: error.stack, ip: clientIp });
    const response = errorResponse("INTERNAL_ERROR", "Error al crear el pedido. Intenta de nuevo.");
    if (idempotencyKey) setIdempotencyKey(idempotencyKey, 500, response);
    return new Response(JSON.stringify(response), { status: 500 });
  }

  logger.info("Guest order created", { orderId: order.id, clientId: guestClient.idCliente, ip: clientIp });

  const response = successResponse(safeSerialize({ order }));
  if (idempotencyKey) setIdempotencyKey(idempotencyKey, 201, response);
  return new Response(JSON.stringify(response), { status: 201 });
};
