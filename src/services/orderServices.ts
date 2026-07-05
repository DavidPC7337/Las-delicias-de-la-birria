import { findAllOrders, findAllOrdersByClientId, findOrderById, insertOrder, updateOrderById, deleteOrderById } from "../repositories/orderRepository";
import { findDetallesByOrderId, insertDetalle, deleteDetallesByOrderId } from "../repositories/orderDetailRepository";
import { findAddressById } from "../repositories/addressRepository";
import { updateMesaEstado } from "../repositories/mesaRepository";
import { findPromocionById } from "../repositories/promocionRepository";
import { findDetallesByPromocionId } from "../repositories/promocionesDetalleRepository";
import { findProductById } from "../repositories/productRepository";
import { findComboById } from "../repositories/comboRepository";
import type { ServiceResponse } from "../types/serviceResponsesTypes";
import type { OrderDTO } from "../dtos/order.dto";
import { toOrderDTO } from "../mappers/order.mapper";
import { logger } from "./loggerService";

const enrichWithRelations = async <T extends { idOrden: number; idDireccion?: number | null; idPromocion?: number | null }>(order: T) => {
  const detallesRaw = await findDetallesByOrderId(order.idOrden);

  const padres = detallesRaw.filter((d) => !d.idDetallePadre);
  const hijos = detallesRaw.filter((d) => d.idDetallePadre);

  const detalles = padres.map((padre) => ({
    ...padre,
    hijos: hijos.filter((h) => h.idDetallePadre === padre.idDetalle),
  }));

  let direccion = null;
  if (order.idDireccion) {
    direccion = await findAddressById(order.idDireccion);
  }

  let promocion = null;
  if (order.idPromocion) {
    try {
      promocion = await findPromocionById(order.idPromocion);
    } catch {}
  }

  return { ...order, detalles, direccion, promocion };
};

const calculateTotals = (detallesInput: Array<{ precioUnitario: string | number; cantidad: number; toppings?: Array<{ precioUnitario?: string | number; cantidad?: number }> }>) => {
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
      return toOrderDTO(enriched);
    }),
  );
  return orders;
};

export const getOrdersByClientId = async (clientId: number) => {
  const results = await findAllOrdersByClientId(clientId);
  const orders = await Promise.all(
    results.map(async (r) => {
      const enriched = await enrichWithRelations(r);
      return toOrderDTO(enriched);
    }),
  );
  return orders;
};

export const getOrderById = async (id: number) => {
  const result = await findOrderById(id);
  if (!result) return null;
  const enriched = await enrichWithRelations(result);
  return toOrderDTO(enriched);
};

export const createOrder = async (
  data: {
    idSucursal: number;
    idCliente: number;
    idDireccion?: number | null;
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

  for (const det of data.detalles) {
    if (data.idPromocion && det.idProducto == null && det.idCombo == null) {
      const promoDetalles = await findDetallesByPromocionId(data.idPromocion);
      const promoToppings = det.toppings ?? [];
      logger.info("Expanding promo items for order", { promoId: data.idPromocion, subItems: promoDetalles.length, toppingsCount: promoToppings.length });
      let firstExpanded = true;
      for (const pd of promoDetalles) {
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
          toppings: firstExpanded ? promoToppings : [],
        });
        firstExpanded = false;
      }
    } else {
      expandedDetalles.push(det);
    }
  }

  let totalDescuento = 0;

  const subtotalValue = calculateTotals(expandedDetalles);

  if (data.idPromocion) {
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

  const order = await insertOrder({
    idSucursal: data.idSucursal,
    idCliente: data.idCliente,
    idDireccion: data.idDireccion ?? null,
    idMesa: data.idMesa ?? null,
    idRepartidor: data.idRepartidor ?? null,
    idPromocion: data.idPromocion ?? null,
    subtotal: subtotalStr,
    descuento: totalDescuentoStr,
    total: totalStr,
    tipoEntrega: data.tipoEntrega,
    numeroComensales: data.numeroComensales ?? 1,
    createUserId: userId,
    updateUserId: userId,
  });

  for (const det of expandedDetalles) {
    const unitPrice = typeof det.precioUnitario === "string" ? parseFloat(det.precioUnitario) : det.precioUnitario;
    const detSubtotal = (unitPrice * det.cantidad).toFixed(2);

    const parentDetail = await insertDetalle({
      idOrden: order.idOrden,
      idProducto: det.idProducto ?? null,
      idCombo: det.idCombo ?? null,
      idTopping: null,
      idDetallePadre: null,
      cantidad: det.cantidad,
      precioUnitario: unitPrice.toFixed(2),
      subtotal: detSubtotal,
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
  logger.info("Order stored", { orderId: order.idOrden, subtotal: subtotalStr, descuento: totalDescuentoStr, total: totalStr, detallesCount: expandedDetalles.length });
  return toOrderDTO(enriched);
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
  const updated = await updateOrderById(id, orderData);
  if (!updated) {
    return { success: false, error: "ORDER_NOT_FOUND" };
  }

  if (detallesInput !== undefined) {
    await deleteDetallesByOrderId(id);
    for (const det of detallesInput) {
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
        createUserId: data.updateUserId ?? existing.createUserId,
        updateUserId: data.updateUserId ?? existing.createUserId,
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
            createUserId: data.updateUserId ?? existing.createUserId,
            updateUserId: data.updateUserId ?? existing.createUserId,
          });
        }
      }
    }
  }

  const enriched = await enrichWithRelations(updated);
  return { success: true, data: toOrderDTO(enriched) };
};

export const updateOrderStatus = async (
  id: number,
  estadoOrden: string,
): Promise<ServiceResponse<OrderDTO>> => {
  const existing = await findOrderById(id);
  if (!existing) {
    return { success: false, error: "ORDER_NOT_FOUND" };
  }

  const updated = await updateOrderById(id, { estadoOrden, updateDate: new Date() });
  if (!updated) {
    return { success: false, error: "ORDER_NOT_FOUND" };
  }

  if (estadoOrden === "Entregada" && existing.idMesa) {
    await updateMesaEstado(existing.idMesa, "Libre");
  }

  if (estadoOrden === "Cancelada" && existing.idMesa) {
    await updateMesaEstado(existing.idMesa, "Libre");
  }

  const enriched = await enrichWithRelations(updated);
  logger.info("Order status updated", { orderId: id, newStatus: estadoOrden });
  return { success: true, data: toOrderDTO(enriched) };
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
