import { findAllOrders, findAllOrdersByClientId, findOrderById, insertOrder, updateOrderById, deleteOrderById } from "../repositories/orderRepository";
import { findDetallesByOrderId, findDetallesByOrderIdWithCategory, findDetalleById, insertDetalle, updateDetalleById, deleteDetallesByOrderId } from "../repositories/orderDetailRepository";
import { findAddressById } from "../repositories/addressRepository";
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
import { getWhatsAppService } from "./whatsappService";

const enrichWithRelations = async <T extends { idOrden: number; idSucursal: number; idCliente: number; idDireccion?: number | null; idPromocion?: number | null }>(order: T) => {
  const detallesRaw = await findDetallesByOrderId(order.idOrden);

  const padres = detallesRaw.filter((d) => !d.idDetallePadre);
  const hijos = detallesRaw.filter((d) => d.idDetallePadre);

  const detalles = padres.map((padre) => ({
    ...padre,
    hijos: hijos.filter((h) => h.idDetallePadre === padre.idDetalle),
  }));

  const [direccion, promocion, cliente, sucursal] = await Promise.all([
    order.idDireccion ? findAddressById(order.idDireccion) : null,
    order.idPromocion ? (async () => { try { return await findPromocionById(Number(order.idPromocion)); } catch { return null; } })() : null,
    findClientById(order.idCliente),
    findSucursalById(order.idSucursal),
  ]);

  return { ...order, detalles, direccion, promocion, cliente, sucursal };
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
      for (const item of comboItems) {
        finalDetalles.push({
          idProducto: item.combo_detalles.idProducto,
          idCombo: null,
          cantidad: Number(item.combo_detalles.cantidad) * Number(det.cantidad),
          precioUnitario: Number(item.productos?.precio ?? 0),
          toppings: det.toppings ?? [],
        });
      }
    } else {
      finalDetalles.push(det);
    }
  }

  let totalDescuento = 0;

  const subtotalValue = calculateTotals(finalDetalles);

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

  if (estadoItem === "Listo" && order) {
    const allDone = padres.every((d) => d.estadoItem === "Listo");
    if (allDone && order.estadoOrden === "En Preparacion") {
      await updateOrderById(detalle.idOrden, { estadoOrden: "Lista", updateDate: new Date() });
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
