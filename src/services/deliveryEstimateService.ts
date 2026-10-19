import { findSucursalById } from "../repositories/sucursalRepository";
import { countOrdersBySucursalAndEstados } from "../repositories/orderRepository";
import { ESTADOS_EN_COLA, MARGEN_ENTREGA_MIN } from "../lib/deliveryEstimate";

// Mismos valores que los default de la tabla `sucursal`; se usan si la
// sucursal no existe.
const DEFAULT_TIEMPO_PREPARACION_MIN = 25;
const DEFAULT_MINUTOS_POR_PEDIDO_EN_COLA = 5;

export type DeliveryEstimate = {
  minutosMin: number;
  minutosMax: number;
  pedidosEnCola: number;
  // Límite superior del rango; es lo que se guarda en ordenes.entrega_estimada.
  entregaEstimada: Date;
};

export const estimateDelivery = async (
  idSucursal: number,
  now: Date = new Date(),
): Promise<DeliveryEstimate> => {
  const sucursal = await findSucursalById(idSucursal);
  const tiempoPreparacion =
    sucursal?.tiempoPreparacionMin ?? DEFAULT_TIEMPO_PREPARACION_MIN;
  const minutosPorPedido =
    sucursal?.minutosPorPedidoEnCola ?? DEFAULT_MINUTOS_POR_PEDIDO_EN_COLA;

  const pedidosEnCola = await countOrdersBySucursalAndEstados(
    idSucursal,
    ESTADOS_EN_COLA,
  );

  const minutosMin = tiempoPreparacion + pedidosEnCola * minutosPorPedido;
  const minutosMax = minutosMin + MARGEN_ENTREGA_MIN;

  return {
    minutosMin,
    minutosMax,
    pedidosEnCola,
    entregaEstimada: new Date(now.getTime() + minutosMax * 60_000),
  };
};
