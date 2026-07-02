import type { OrderDTO, OrderDetailDTO, OrderDetailToppingDTO } from "../dtos/order.dto";

const toToppingDTO = (det: any): OrderDetailToppingDTO => ({
  idDetalle: Number(det.idDetalle),
  idTopping: Number(det.idTopping),
  nombreTopping: det.topping?.nombre ?? "",
  precioExtra: det.precioUnitario,
  cantidad: Number(det.cantidad),
  subtotal: det.subtotal,
});

const toDetalleDTO = (det: any): OrderDetailDTO => {
  const hijos: any[] = det.hijos ?? [];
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
    toppings: hijos.map(toToppingDTO),
  };
};

export const toOrderDTO = (order: any): OrderDTO => {
  const detallesList: any[] = order.detalles ?? [];
  const dir = order.direccion;
  return {
    id: Number(order.idOrden),
    idSucursal: Number(order.idSucursal),
    nombreSucursal: order.sucursal?.nombre ?? "",
    idCliente: Number(order.idCliente),
    nombreCliente: order.cliente?.nombre ?? order.cliente?.nombreCompleto ?? "",
    idDireccion: order.idDireccion ? Number(order.idDireccion) : null,
    direccionCalle: dir?.calle ?? null,
    direccionNumeroExterior: dir?.numeroExterior ?? null,
    direccionNumeroInterior: dir?.numeroInterior ?? null,
    direccionColonia: dir?.colonia ?? null,
    direccionCodigoPostal: dir?.codigoPostal ?? null,
    direccionAlias: dir?.aliasDireccion ?? null,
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
    numeroComensales: Number(order.numeroComensales),
    detalles: detallesList.map(toDetalleDTO),
    createDate: order.createDate,
  };
};
