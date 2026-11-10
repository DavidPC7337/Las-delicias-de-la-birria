import type { OrderDTO, OrderDetailDTO, OrderDetailToppingDTO } from "../dtos/order.dto";
import { MARGEN_ENTREGA_MIN } from "../lib/deliveryEstimate";

type OrderDetailToppingRow = {
  idDetalle: number;
  idTopping: number;
  precioUnitario: string;
  cantidad: number;
  subtotal: string;
  topping?: { nombre: string } | null;
};

type OrderDetailRow = {
  idDetalle: number;
  idProducto: number | null;
  idCombo: number | null;
  idTopping: number | null;
  cantidad: number;
  precioUnitario: string;
  subtotal: string;
  estadoItem?: string;
  tipoItem?: string;
  producto?: { nombre: string } | null;
  combo?: { nombre: string } | null;
  topping?: { nombre: string } | null;
  hijos?: OrderDetailToppingRow[];
};

type OrderRow = {
  idOrden: number;
  idSucursal: number;
  idCliente: number;
  idDireccion: number | null;
  idMesa: number | null;
  idRepartidor: number | null;
  idPromocion: number | null;
  subtotal: string;
  descuento: string;
  total: string;
  tipoEntrega: string;
  estadoOrden: string;
  numeroComensales: number;
  entregaEstimada?: Date | string | null;
  metodoPago?: string | null;
  pagaCon?: string | null;
  pagoVerificado?: boolean;
  createDate: Date | string;
  createUserId: number;
  updateDate: Date | string;
  updateUserId: number;
  fechaEstado?: Date | string;
  rowId: bigint | null;
  sucursal?: { nombre: string } | null;
  cliente?: {
    nombre: string;
    nombreCompleto?: string;
    telefono?: string;
    preferencias?: string | null;
  } | null;
  // Copia de la dirección guardada en el pedido.
  direccionAlias?: string | null;
  direccionCalle?: string | null;
  direccionNumeroExterior?: string | null;
  direccionNumeroInterior?: string | null;
  direccionColonia?: string | null;
  direccionCodigoPostal?: string | null;
  direccionReferencias?: string | null;
  direccionUrlMaps?: string | null;
  mesa?: { numeroMesa: number | null } | null;
  repartidor?: { nombre: string | null } | null;
  promocion?: { nombre: string | null } | null;
  detalles?: OrderDetailRow[];
};

const toToppingDTO = (det: OrderDetailToppingRow): OrderDetailToppingDTO => ({
  idDetalle: Number(det.idDetalle),
  idTopping: Number(det.idTopping),
  nombreTopping: det.topping?.nombre ?? "",
  precioExtra: det.precioUnitario,
  cantidad: Number(det.cantidad),
  subtotal: det.subtotal,
});

const toDetalleDTO = (det: OrderDetailRow): OrderDetailDTO => {
  const hijos = det.hijos ?? [];
  return {
    idDetalle: Number(det.idDetalle),
    idProducto: det.idProducto ? Number(det.idProducto) : null,
    nombreProducto: det.producto?.nombre ?? null,
    idCombo: det.idCombo ? Number(det.idCombo) : null,
    nombreCombo: det.combo?.nombre ?? null,
    idTopping: det.idTopping ? Number(det.idTopping) : null,
    nombreTopping: det.topping?.nombre ?? null,
    cantidad: Number(det.cantidad),
    precioUnitario: det.precioUnitario,
    subtotal: det.subtotal,
    estadoItem: det.estadoItem ?? "Pendiente",
    tipoItem: det.tipoItem ?? "comida",
    toppings: hijos.map(toToppingDTO),
  };
};

// El rango se reconstruye a partir de la hora de creación porque solo se
// guarda el límite superior (entrega_estimada).
const toEntregaEstimadaDTO = (
  entregaEstimada: Date | string | null | undefined,
  createDate: Date | string,
): Pick<OrderDTO, "entregaEstimada" | "entregaMinutosMin" | "entregaMinutosMax"> => {
  const entrega = entregaEstimada ? new Date(entregaEstimada) : null;
  const creada = new Date(createDate);
  if (!entrega || Number.isNaN(entrega.getTime()) || Number.isNaN(creada.getTime())) {
    return { entregaEstimada: null, entregaMinutosMin: null, entregaMinutosMax: null };
  }
  const max = Math.round((entrega.getTime() - creada.getTime()) / 60_000);
  return {
    entregaEstimada: entrega.toISOString(),
    entregaMinutosMin: Math.max(0, max - MARGEN_ENTREGA_MIN),
    entregaMinutosMax: max,
  };
};

export const toOrderDTO = (order: OrderRow): OrderDTO => {
  const detallesList = order.detalles ?? [];
  return {
    id: Number(order.idOrden),
    idSucursal: Number(order.idSucursal),
    nombreSucursal: order.sucursal?.nombre ?? "",
    idCliente: Number(order.idCliente),
    nombreCliente: order.cliente?.nombre ?? order.cliente?.nombreCompleto ?? "",
    telefonoCliente: order.cliente?.telefono ?? "",
    // Nota del cliente (alergias, "sin cebolla"). Es la vigente, no una copia
    // de cuando se hizo el pedido.
    preferenciasCliente: order.cliente?.preferencias ?? null,
    idDireccion: order.idDireccion ? Number(order.idDireccion) : null,
    // De la copia del pedido, no de la dirección actual del cliente: editarla o
    // borrarla no cambia el historial.
    direccionCalle: order.direccionCalle ?? null,
    direccionNumeroExterior: order.direccionNumeroExterior ?? null,
    direccionNumeroInterior: order.direccionNumeroInterior ?? null,
    direccionColonia: order.direccionColonia ?? null,
    direccionCodigoPostal: order.direccionCodigoPostal ?? null,
    direccionAlias: order.direccionAlias ?? null,
    direccionReferencias: order.direccionReferencias ?? null,
    direccionUrlMaps: order.direccionUrlMaps ?? null,
    idMesa: order.idMesa ? Number(order.idMesa) : null,
    numeroMesa: order.mesa?.numeroMesa ?? null,
    idRepartidor: order.idRepartidor ? Number(order.idRepartidor) : null,
    nombreRepartidor: order.repartidor?.nombre ?? null,
    idPromocion: order.idPromocion ? Number(order.idPromocion) : null,
    nombrePromocion: order.promocion?.nombre ?? null,
    subtotal: order.subtotal,
    descuento: order.descuento,
    total: order.total,
    tipoEntrega: order.tipoEntrega,
    estadoOrden: order.estadoOrden,
    metodoPago: order.metodoPago ?? null,
    pagaCon: order.pagaCon ?? null,
    cambio: order.pagaCon && order.total ? (Number(order.pagaCon) - Number(order.total)).toFixed(2) : null,
    pagoVerificado: order.pagoVerificado ?? true,
    numeroComensales: Number(order.numeroComensales),
    ...toEntregaEstimadaDTO(order.entregaEstimada, order.createDate),
    detalles: detallesList.map(toDetalleDTO),
    createDate: String(order.createDate),
    fechaEstado: String(order.fechaEstado ?? order.createDate),
  };
};
