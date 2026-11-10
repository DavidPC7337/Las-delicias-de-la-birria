import { findAllOrders, findAllOrdersByClientId, findOrderById, insertOrder, updateOrderById, deleteOrderById } from "../repositories/orderRepository";
import { findDetallesByOrderId, findDetalleById, insertDetalle, updateDetalleById, deleteDetallesByOrderId } from "../repositories/orderDetailRepository";
import { findClientAddress } from "../repositories/addressRepository";
import { findClientById } from "../repositories/clientRespository";
import { findSucursalById } from "../repositories/sucursalRepository";
import { updateMesaEstado } from "../repositories/mesaRepository";
import { findPromocionById } from "../repositories/promocionRepository";
import { findDetallesByPromocionId } from "../repositories/promocionesDetalleRepository";
import { findProductById, findProductCategoryType } from "../repositories/productRepository";
import { findComboById } from "../repositories/comboRepository";
import { findDetallesByComboId } from "../repositories/comboDetalleRepository";
import type { ServiceResponse } from "../types/serviceResponsesTypes";
import type { OrderDTO } from "../dtos/order.dto";
import { toOrderDTO } from "../mappers/order.mapper";
import { logger } from "./loggerService";
import { estimateDelivery } from "./deliveryEstimateService";
import { getWhatsAppService } from "./whatsappService";

const enrichWithRelations = async <T extends { idOrden: number; idSucursal: number; idCliente: number; idDireccion?: number | null; idPromocion?: number | null }>(order: T) => {
  const detallesRaw = await findDetallesByOrderId(order.idOrden);

  const padres = detallesRaw.filter((d) => !d.idDetallePadre);
  const hijos = detallesRaw.filter((d) => d.idDetallePadre);

  const detalles = padres.map((padre) => ({
    ...padre,
    hijos: hijos.filter((h) => h.idDetallePadre === padre.idDetalle),
  }));

  // La dirección no se consulta: el pedido lleva su propia copia (direccion_*).
  const [promocion, cliente, sucursal] = await Promise.all([
    order.idPromocion ? (async () => { try { return await findPromocionById(Number(order.idPromocion)); } catch { return null; } })() : null,
    findClientById(order.idCliente),
    findSucursalById(order.idSucursal),
  ]);

  return { ...order, detalles, promocion, cliente, sucursal };
};

export type AddressSnapshot = {
  direccionAlias: string | null;
  direccionCalle: string;
  direccionNumeroExterior: string;
  direccionNumeroInterior: string | null;
  direccionColonia: string;
  direccionCodigoPostal: string;
  direccionReferencias: string | null;
  direccionUrlMaps: string | null;
};

export const toAddressSnapshot = (addr: {
  aliasDireccion: string | null;
  calle: string;
  numeroExterior: string;
  numeroInterior: string | null;
  colonia: string;
  codigoPostal: string;
  referencias: string | null;
  urlMaps: string | null;
}): AddressSnapshot => ({
  direccionAlias: addr.aliasDireccion,
  direccionCalle: addr.calle,
  direccionNumeroExterior: addr.numeroExterior,
  direccionNumeroInterior: addr.numeroInterior,
  direccionColonia: addr.colonia,
  direccionCodigoPostal: addr.codigoPostal,
  direccionReferencias: addr.referencias,
  direccionUrlMaps: addr.urlMaps,
});

const EMPTY_SNAPSHOT: Record<keyof AddressSnapshot, null> = {
  direccionAlias: null,
  direccionCalle: null,
  direccionNumeroExterior: null,
  direccionNumeroInterior: null,
  direccionColonia: null,
  direccionCodigoPostal: null,
  direccionReferencias: null,
  direccionUrlMaps: null,
};

// A domicilio exige una dirección DEL cliente del pedido; otros tipos no llevan
// dirección. Una dirección ajena responde igual que una inexistente.
export const resolveOrderAddress = async (
  idCliente: number,
  tipoEntrega: string,
  idDireccion: number | null | undefined,
): Promise<
  | { ok: true; idDireccion: number | null; snapshot: AddressSnapshot | typeof EMPTY_SNAPSHOT }
  | { ok: false; error: "ADDRESS_REQUIRED" | "ADDRESS_NOT_FOUND" }
> => {
  if (tipoEntrega !== "Domicilio") return { ok: true, idDireccion: null, snapshot: EMPTY_SNAPSHOT };
  if (!idDireccion) return { ok: false, error: "ADDRESS_REQUIRED" };

  const address = await findClientAddress(idCliente, idDireccion);
  if (!address) return { ok: false, error: "ADDRESS_NOT_FOUND" };

  return { ok: true, idDireccion: address.idDireccion, snapshot: toAddressSnapshot(address) };
};

const calculateTotals =(detallesInput: Array<{ precioUnitario: string | number; cantidad: number; toppings?: Array<{ precioUnitario?: string | number; cantidad?: number }> }>) => {
  let subtotal = 0;
  for (const det of detallesInput) {
    const unitPrice = typeof det.precioUnitario === "string" ? parseFloat(det.precioUnitario) : det.precioUnitario;
    const detSubtotal = unitPrice * det.cantidad;
    subtotal += detSubtotal;

    if (det.toppings) {
      for (const top of det.toppings) {
        const topPrice = typeof top.precioUnitario === "string" ? parseFloat(top.precioUnitario) : (top.precioUnitario ?? 0);
        subtotal += topPrice * (top.cantidad ?? 1);
      }
    }
  }
  return subtotal;
};

export const getOrders = async () => {
  const results = await findAllOrders();
  const orders = await Promise.all(
    results.map(async (r) => {
      const enriched = await enrichWithRelations(r);
      return toOrderDTO(enriched as Parameters<typeof toOrderDTO>[0]);
    }),
  );
  return orders;
};

export const getOrdersByClientId = async (clientId: number) => {
  const results = await findAllOrdersByClientId(clientId);
  const orders = await Promise.all(
    results.map(async (r) => {
      const enriched = await enrichWithRelations(r);
      return toOrderDTO(enriched as Parameters<typeof toOrderDTO>[0]);
    }),
  );
  return orders;
};

export const getOrderById = async (id: number) => {
  const result = await findOrderById(id);
  if (!result) return null;
  const enriched = await enrichWithRelations(result);
  return toOrderDTO(enriched as Parameters<typeof toOrderDTO>[0]);
};

export const createOrder = async (
  data: {
    idSucursal: number;
    idCliente: number;
    idDireccion?: number | null;
    // Copia ya validada por resolveOrderAddress (o construida en el pedido de invitado).
    direccion?: Partial<Record<keyof AddressSnapshot, string | null>>;
    idMesa?: number | null;
    idRepartidor?: number | null;
    idPromocion?: number | null;
    tipoEntrega: string;
    numeroComensales?: number;
    detalles: {
      idProducto?: number | null;
      idCombo?: number | null;
      cantidad: number;
      precioUnitario: string | number;
      toppings?: { idTopping: number; cantidad: number; precioUnitario?: string | number }[];
    }[];
  },
  userId: number,
) => {
  const expandedDetalles: Array<{
    idProducto?: number | null;
    idCombo?: number | null;
    cantidad: number;
    precioUnitario: string | number;
    toppings?: Array<{ idTopping: number; cantidad: number; precioUnitario?: string | number }>;
  }> = [];

  let serverExpandedPromo = false;

  for (const det of data.detalles) {
    if (data.idPromocion && det.idProducto == null && det.idCombo == null) {
      serverExpandedPromo = true;
      const promoDetalles = await findDetallesByPromocionId(data.idPromocion);
      const promoToppings = det.toppings ?? [];
      logger.info("Expanding promo items for order", { promoId: data.idPromocion, subItems: promoDetalles.length, toppingsCount: promoToppings.length });
      for (let pi = 0; pi < promoDetalles.length; pi++) {
        const pd = promoDetalles[pi];
        let unitPrice = 0;
        if (pd.idProducto != null) {
          const prod = await findProductById(pd.idProducto);
          unitPrice = Number(prod?.productos?.precio ?? 0);
        } else if (pd.idCombo != null) {
          const comb = await findComboById(pd.idCombo);
          unitPrice = Number(comb?.precio ?? 0);
        }
        expandedDetalles.push({
          idProducto: pd.idProducto ?? null,
          idCombo: pd.idCombo ?? null,
          cantidad: Number(pd.cantidad) * Number(det.cantidad),
          precioUnitario: unitPrice,
          toppings: promoToppings,
        });
      }
    } else {
      expandedDetalles.push(det);
    }
  }

  const finalDetalles: Array<{
    idProducto?: number | null;
    idCombo?: number | null;
    cantidad: number;
    precioUnitario: string | number;
    toppings?: Array<{ idTopping: number; cantidad: number; precioUnitario?: string | number }>;
  }> = [];

  for (const det of expandedDetalles) {
    if (det.idCombo != null) {
      const comboItems = await findDetallesByComboId(det.idCombo);
      const clientPrice = typeof det.precioUnitario === "string" ? parseFloat(det.precioUnitario) : Number(det.precioUnitario) || 0;
      const totalDbPrice = comboItems.reduce((s, item) => s + Number(item.productos?.precio ?? 0) * Number(item.combo_detalles?.cantidad ?? 1), 0) || 1;
      for (const item of comboItems) {
        const dbUnitPrice = Number(item.productos?.precio ?? 0);
        const qty = Number(item.combo_detalles.cantidad) * Number(det.cantidad);
        const unitPrice = totalDbPrice > 0
          ? Math.round((clientPrice * (dbUnitPrice / totalDbPrice)) * 100) / 100
          : Math.round((clientPrice / comboItems.length) * 100) / 100;
        finalDetalles.push({
          idProducto: item.combo_detalles.idProducto,
          idCombo: null,
          cantidad: qty,
          precioUnitario: unitPrice,
          toppings: det.toppings ?? [],
        });
      }
    } else {
      finalDetalles.push(det);
    }
  }

  let totalDescuento = 0;

  const subtotalValue = calculateTotals(finalDetalles);

  if (data.idPromocion && serverExpandedPromo) {
    const promo = await findPromocionById(data.idPromocion);
    if (promo) {
      if (promo.tipoDescuento === "Porcentaje") {
        const pct = parseFloat(promo.valorDescuento);
        totalDescuento = subtotalValue * (pct / 100);
      } else if (promo.tipoDescuento === "PrecioEspecial") {
        const special = parseFloat(promo.valorDescuento);
        totalDescuento = Math.max(0, subtotalValue - special);
      }
      logger.info("Discount applied", { subtotal: subtotalValue, tipo: promo.tipoDescuento, valor: promo.valorDescuento, descuento: totalDescuento });
    }
  }

  const totalDescuentoStr = totalDescuento.toFixed(2);
  const subtotalStr = subtotalValue.toFixed(2);
  const totalStr = (subtotalValue - totalDescuento).toFixed(2);

  // Se calcula antes de insertar para que el pedido nuevo no se cuente a sí mismo.
  const { entregaEstimada } = await estimateDelivery(data.idSucursal);

  const order = await insertOrder({
    idSucursal: data.idSucursal,
    idCliente: data.idCliente,
    idDireccion: data.idDireccion ?? null,
    ...data.direccion,
    idMesa: data.idMesa ?? null,
    idRepartidor: data.idRepartidor ?? null,
    idPromocion: data.idPromocion ?? null,
    subtotal: subtotalStr,
    descuento: totalDescuentoStr,
    total: totalStr,
    tipoEntrega: data.tipoEntrega,
    numeroComensales: data.numeroComensales ?? 1,
    entregaEstimada,
    createUserId: userId,
    updateUserId: userId,
  });

  const getTipoItem = async (idProducto?: number | null): Promise<string> => {
    if (idProducto != null) {
      const tipo = await findProductCategoryType(idProducto);
      if (tipo === "bebida") return "bebida";
    }
    return "comida";
  };

  for (const det of finalDetalles) {
    const unitPrice = typeof det.precioUnitario === "string" ? parseFloat(det.precioUnitario) : det.precioUnitario;
    const detSubtotal = (unitPrice * det.cantidad).toFixed(2);
    const tipoItem = await getTipoItem(det.idProducto);

    const parentDetail = await insertDetalle({
      idOrden: order.idOrden,
      idProducto: det.idProducto ?? null,
      idCombo: det.idCombo ?? null,
      idTopping: null,
      idDetallePadre: null,
      cantidad: det.cantidad,
      precioUnitario: unitPrice.toFixed(2),
      subtotal: detSubtotal,
      estadoItem: "Pendiente",
      tipoItem,
      createUserId: userId,
      updateUserId: userId,
    });

    if (det.toppings && det.toppings.length > 0) {
      for (const top of det.toppings) {
        const topPrice = typeof top.precioUnitario === "string" ? parseFloat(top.precioUnitario) : (top.precioUnitario ?? 0);
        const topSubtotal = (topPrice * (top.cantidad ?? 1)).toFixed(2);

        await insertDetalle({
          idOrden: order.idOrden,
          idProducto: null,
          idCombo: null,
          idTopping: top.idTopping,
          idDetallePadre: parentDetail.idDetalle,
          cantidad: top.cantidad ?? 1,
          precioUnitario: topPrice.toFixed(2),
          subtotal: topSubtotal,
          createUserId: userId,
          updateUserId: userId,
        });
      }
    }
  }

  if (data.idMesa) {
    await updateMesaEstado(data.idMesa, "Ocupada");
  }

  const enriched = await enrichWithRelations(order);
  const orderDTO = toOrderDTO(enriched as Parameters<typeof toOrderDTO>[0]);
  logger.info("Order stored", { orderId: order.idOrden, subtotal: subtotalStr, descuento: totalDescuentoStr, total: totalStr, detallesCount: expandedDetalles.length });

  getWhatsAppService().sendOrderConfirmation(orderDTO).catch((e) =>
    logger.error("WhatsApp confirmation failed", { orderId: order.idOrden, error: e })
  );

  return orderDTO;
};

export const updateOrder = async (
  id: number,
  data: Record<string, unknown>,
): Promise<ServiceResponse<OrderDTO>> => {
  const existing = await findOrderById(id);
  if (!existing) {
    return { success: false, error: "ORDER_NOT_FOUND" };
  }

  const { detalles: detallesInput, ...orderData } = data;
  if (orderData.estadoOrden && orderData.estadoOrden !== existing.estadoOrden) {
    orderData.fechaEstado = new Date();
  }

  // Cambiar la dirección o el tipo de entrega vuelve a validar que la dirección
  // sea del cliente del pedido y renueva la copia.
  const tipoCambia = orderData.tipoEntrega !== undefined && orderData.tipoEntrega !== existing.tipoEntrega;
  if (orderData.idDireccion !== undefined || tipoCambia) {
    const resolved = await resolveOrderAddress(
      existing.idCliente,
      String(orderData.tipoEntrega ?? existing.tipoEntrega),
      orderData.idDireccion !== undefined ? (orderData.idDireccion as number | null) : existing.idDireccion,
    );
    if (!resolved.ok) return { success: false, error: resolved.error };
    Object.assign(orderData, { idDireccion: resolved.idDireccion, ...resolved.snapshot });
  }
  const updated = await updateOrderById(id, orderData);
  if (!updated) {
    return { success: false, error: "ORDER_NOT_FOUND" };
  }

  if (detallesInput !== undefined) {
    await deleteDetallesByOrderId(id);
    const detallesArr = Array.isArray(detallesInput) ? detallesInput : [];
    for (const det of detallesArr) {
      const unitPrice = typeof det.precioUnitario === "string" ? parseFloat(det.precioUnitario) : det.precioUnitario;
      const detSubtotal = (unitPrice * det.cantidad).toFixed(2);

      const parentDetail = await insertDetalle({
        idOrden: id,
        idProducto: det.idProducto ?? null,
        idCombo: det.idCombo ?? null,
        idTopping: null,
        idDetallePadre: null,
        cantidad: det.cantidad,
        precioUnitario: unitPrice.toFixed(2),
        subtotal: detSubtotal,
        createUserId: Number(data.updateUserId) || existing.createUserId,
        updateUserId: Number(data.updateUserId) || existing.createUserId,
      });

      if (det.toppings && det.toppings.length > 0) {
        for (const top of det.toppings) {
          const topPrice = typeof top.precioUnitario === "string" ? parseFloat(top.precioUnitario) : (top.precioUnitario ?? 0);
          const topSubtotal = (topPrice * (top.cantidad ?? 1)).toFixed(2);

          await insertDetalle({
            idOrden: id,
            idProducto: null,
            idCombo: null,
            idTopping: top.idTopping,
            idDetallePadre: parentDetail.idDetalle,
            cantidad: top.cantidad ?? 1,
            precioUnitario: topPrice.toFixed(2),
            subtotal: topSubtotal,
            createUserId: Number(data.updateUserId) || existing.createUserId,
            updateUserId: Number(data.updateUserId) || existing.createUserId,
          });
        }
      }
    }
  }

  const enriched = await enrichWithRelations(updated);
  return { success: true, data: toOrderDTO(enriched as Parameters<typeof toOrderDTO>[0]) };
};

export const updateOrderStatus = async (
  id: number,
  estadoOrden: string,
): Promise<ServiceResponse<OrderDTO>> => {
  const existing = await findOrderById(id);
  if (!existing) {
    return { success: false, error: "ORDER_NOT_FOUND" };
  }

  if (
    existing.metodoPago === "transferencia" &&
    !existing.pagoVerificado &&
    estadoOrden !== "Recibida" &&
    estadoOrden !== "Cancelada"
  ) {
    return { success: false, error: "PAYMENT_NOT_VERIFIED" };
  }

  const updated = await updateOrderById(id, { estadoOrden, updateDate: new Date(), fechaEstado: new Date() });
  if (!updated) {
    return { success: false, error: "ORDER_NOT_FOUND" };
  }

  if (estadoOrden === "Entregada" && existing.idMesa) {
    await updateMesaEstado(existing.idMesa, "Libre");
  }

  if (estadoOrden === "Cancelada") {
    if (existing.idMesa) {
      await updateMesaEstado(existing.idMesa, "Libre");
    }
    const detalles = await findDetallesByOrderId(id);
    for (const det of detalles) {
      await updateDetalleById(det.idDetalle, {
        estadoItem: "Cancelado",
        updateDate: new Date(),
        updateUserId: Number(existing.updateUserId) || Number(existing.createUserId),
      });
    }
  }

  const enriched = await enrichWithRelations(updated);
  const orderDTO = toOrderDTO(enriched as Parameters<typeof toOrderDTO>[0]);
  logger.info("Order status updated", { orderId: id, newStatus: estadoOrden });

  if (["Lista", "En Camino", "Entregada", "Cancelada"].includes(estadoOrden)) {
    getWhatsAppService().sendOrderStatusUpdate(orderDTO, estadoOrden).catch((e) =>
      logger.error("WhatsApp status update failed", { orderId: id, status: estadoOrden, error: e })
    );
  }

  return { success: true, data: orderDTO };
};

export const updateItemStatus = async (
  detalleId: number,
  estadoItem: string,
  userId: number,
): Promise<ServiceResponse<{ detalleId: number; estadoItem: string; orderId: number }>> => {
  const detalle = await findDetalleById(detalleId);
  if (!detalle) {
    return { success: false, error: "ITEM_NOT_FOUND" };
  }

  const updated = await updateDetalleById(detalleId, { estadoItem, updateDate: new Date(), updateUserId: userId });
  if (!updated) {
    return { success: false, error: "UPDATE_FAILED" };
  }

  const detalles = await findDetallesByOrderId(detalle.idOrden);
  const padres = detalles.filter((d) => !d.idDetallePadre);
  const order = await findOrderById(detalle.idOrden);

  if (order) {
    const activePadres = padres.filter((d) => d.estadoItem !== "Cancelado");

    if (activePadres.length === 0) {
      await updateOrderById(detalle.idOrden, {
        estadoOrden: "Cancelada",
        updateDate: new Date(),
        updateUserId: userId,
        fechaEstado: new Date(),
      });
      if (order.idMesa) {
        await updateMesaEstado(order.idMesa, "Libre");
      }
      logger.info("Order auto-cancelled (no active items)", { orderId: detalle.idOrden });

      const autoOrder = await findOrderById(detalle.idOrden);
      if (autoOrder) {
        const autoEnriched = await enrichWithRelations(autoOrder);
        const autoDTO = toOrderDTO(autoEnriched as Parameters<typeof toOrderDTO>[0]);
        getWhatsAppService().sendOrderStatusUpdate(autoDTO, "Cancelada").catch((e) =>
          logger.error("WhatsApp auto-cancel update failed", { orderId: detalle.idOrden, error: e })
        );
      }
    } else if (
      estadoItem === "Listo" &&
      activePadres.every((d) => d.estadoItem === "Listo") &&
      order.estadoOrden === "En Preparacion"
    ) {
      await updateOrderById(detalle.idOrden, { estadoOrden: "Lista", updateDate: new Date(), fechaEstado: new Date() });
      logger.info("Order auto-advanced to Lista", { orderId: detalle.idOrden });

      const autoOrder = await findOrderById(detalle.idOrden);
      if (autoOrder) {
        const autoEnriched = await enrichWithRelations(autoOrder);
        const autoDTO = toOrderDTO(autoEnriched as Parameters<typeof toOrderDTO>[0]);
        getWhatsAppService().sendOrderStatusUpdate(autoDTO, "Lista").catch((e) =>
          logger.error("WhatsApp auto-status update failed", { orderId: detalle.idOrden, error: e })
        );
      }
    }
  }

  return { success: true, data: { detalleId, estadoItem, orderId: detalle.idOrden } };
};

export const cancelOrderItem = async (
  detalleId: number,
  userId: number,
): Promise<ServiceResponse<OrderDTO>> => {
  const detalle = await findDetalleById(detalleId);
  if (!detalle) {
    return { success: false, error: "ITEM_NOT_FOUND" };
  }

  if (detalle.estadoItem === "Cancelado") {
    return { success: false, error: "ITEM_ALREADY_CANCELLED" };
  }

  const order = await findOrderById(detalle.idOrden);
  if (!order) {
    return { success: false, error: "ORDER_NOT_FOUND" };
  }

  if (order.estadoOrden === "Cancelada") {
    return { success: false, error: "ORDER_ALREADY_CANCELLED" };
  }

  await updateDetalleById(detalleId, {
    estadoItem: "Cancelado",
    updateDate: new Date(),
    updateUserId: userId,
  });

  const detalles = await findDetallesByOrderId(detalle.idOrden);
  const children = detalles.filter((d) => d.idDetallePadre === detalleId);
  for (const child of children) {
    await updateDetalleById(child.idDetalle, {
      estadoItem: "Cancelado",
      updateDate: new Date(),
      updateUserId: userId,
    });
  }

  const allDetails = await findDetallesByOrderId(detalle.idOrden);
  const activeRows = allDetails.filter((d) => d.estadoItem !== "Cancelado");
  const activePadres = activeRows.filter((d) => !d.idDetallePadre);

  if (activePadres.length === 0) {
    await updateOrderById(detalle.idOrden, {
      estadoOrden: "Cancelada",
      updateDate: new Date(),
      updateUserId: userId,
      fechaEstado: new Date(),
    });
    if (order.idMesa) {
      await updateMesaEstado(order.idMesa, "Libre");
    }
    logger.info("Order auto-cancelled after last item cancelled", { orderId: detalle.idOrden, detalleId });

    const cancelledOrder = await findOrderById(detalle.idOrden);
    if (cancelledOrder) {
      const enriched = await enrichWithRelations(cancelledOrder);
      const orderDTO = toOrderDTO(enriched as Parameters<typeof toOrderDTO>[0]);
      getWhatsAppService().sendOrderStatusUpdate(orderDTO, "Cancelada").catch((e) =>
        logger.error("WhatsApp cancel update failed", { orderId: detalle.idOrden, error: e })
      );
      return { success: true, data: orderDTO };
    }
    return { success: false, error: "ORDER_NOT_FOUND" };
  }

  const subtotalValue = activeRows.reduce((sum, d) => sum + parseFloat(String(d.subtotal)), 0);
  const originalSubtotal = parseFloat(String(order.subtotal)) || subtotalValue;
  const originalDescuento = parseFloat(String(order.descuento)) || 0;
  const descuento =
    originalDescuento > 0 && originalSubtotal > 0
      ? Math.min(originalDescuento, (subtotalValue / originalSubtotal) * originalDescuento)
      : 0;

  const subtotalStr = subtotalValue.toFixed(2);
  const descuentoStr = descuento.toFixed(2);
  const totalStr = Math.max(0, subtotalValue - descuento).toFixed(2);

  await updateOrderById(detalle.idOrden, {
    subtotal: subtotalStr,
    descuento: descuentoStr,
    total: totalStr,
    updateDate: new Date(),
    updateUserId: userId,
  });
  logger.info("Item cancelled, totals recomputed", {
    orderId: detalle.idOrden,
    detalleId,
    subtotal: subtotalStr,
    descuento: descuentoStr,
    total: totalStr,
  });

  if (
    order.estadoOrden === "En Preparacion" &&
    activePadres.every((d) => d.estadoItem === "Listo")
  ) {
    await updateOrderById(detalle.idOrden, {
      estadoOrden: "Lista",
      updateDate: new Date(),
      updateUserId: userId,
      fechaEstado: new Date(),
    });
    logger.info("Order auto-advanced to Lista after item cancelled", { orderId: detalle.idOrden });
  }

  const refreshedOrder = await findOrderById(detalle.idOrden);
  if (!refreshedOrder) {
    return { success: false, error: "ORDER_NOT_FOUND" };
  }
  const enriched = await enrichWithRelations(refreshedOrder);
  return { success: true, data: toOrderDTO(enriched as Parameters<typeof toOrderDTO>[0]) };
};

export const updateOrderPayment = async (
  id: number,
  metodoPago: string,
  pagaCon?: number | null,
): Promise<ServiceResponse<OrderDTO>> => {
  const existing = await findOrderById(id);
  if (!existing) {
    return { success: false, error: "ORDER_NOT_FOUND" };
  }

  const data: Record<string, unknown> = {
    metodoPago,
    pagoVerificado: metodoPago !== "transferencia",
    updateDate: new Date(),
    updateUserId: Number(existing.updateUserId),
  };

  if (pagaCon != null) {
    data.pagaCon = pagaCon.toFixed(2);
  }

  const updated = await updateOrderById(id, data);
  if (!updated) {
    return { success: false, error: "ORDER_NOT_FOUND" };
  }

  const enriched = await enrichWithRelations(updated);
  logger.info("Order payment method updated", { orderId: id, metodoPago, pagaCon });
  return { success: true, data: toOrderDTO(enriched as Parameters<typeof toOrderDTO>[0]) };
};

export const verifyOrderPayment = async (
  id: number,
): Promise<ServiceResponse<OrderDTO>> => {
  const existing = await findOrderById(id);
  if (!existing) {
    return { success: false, error: "ORDER_NOT_FOUND" };
  }

  const updated = await updateOrderById(id, {
    pagoVerificado: true,
    updateDate: new Date(),
    updateUserId: Number(existing.updateUserId),
  });
  if (!updated) {
    return { success: false, error: "ORDER_NOT_FOUND" };
  }

  const enriched = await enrichWithRelations(updated);
  logger.info("Order payment verified", { orderId: id });
  return { success: true, data: toOrderDTO(enriched as Parameters<typeof toOrderDTO>[0]) };
};

export const deleteOrder = async (
  id: number,
): Promise<ServiceResponse<null>> => {
  const existing = await findOrderById(id);
  if (!existing) {
    return { success: false, error: "ORDER_NOT_FOUND" };
  }

  if (existing.idMesa) {
    await updateMesaEstado(existing.idMesa, "Libre");
  }

  await deleteOrderById(id);
  return { success: true, data: null };
};
