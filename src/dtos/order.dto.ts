export type OrderDetailToppingDTO = {
  idDetalle: number;
  idTopping: number;
  nombreTopping: string;
  precioExtra: string;
  cantidad: number;
  subtotal: string;
};

export type OrderDetailDTO = {
  idDetalle: number;
  idProducto: number | null;
  nombreProducto: string | null;
  idCombo: number | null;
  nombreCombo: string | null;
  idTopping: number | null;
  nombreTopping: string | null;
  cantidad: number;
  precioUnitario: string;
  subtotal: string;
  estadoItem: string;
  tipoItem: string;
  toppings: OrderDetailToppingDTO[];
};

export type OrderDTO = {
  id: number;
  idSucursal: number;
  nombreSucursal: string;
  idCliente: number;
  nombreCliente: string;
  telefonoCliente: string;
  preferenciasCliente: string | null;
  idDireccion: number | null;
  direccionCalle: string | null;
  direccionNumeroExterior: string | null;
  direccionNumeroInterior: string | null;
  direccionColonia: string | null;
  direccionCodigoPostal: string | null;
  direccionAlias: string | null;
  direccionReferencias: string | null;
  direccionUrlMaps: string | null;
  idMesa: number | null;
  numeroMesa: number | null;
  idRepartidor: number | null;
  nombreRepartidor: string | null;
  idPromocion: number | null;
  nombrePromocion: string | null;
  subtotal: string;
  descuento: string;
  total: string;
  tipoEntrega: string;
  estadoOrden: string;
  metodoPago: string | null;
  pagaCon: string | null;
  cambio: string | null;
  pagoVerificado: boolean;
  numeroComensales: number;
  // ISO; null en pedidos creados antes de existir el estimado.
  entregaEstimada: string | null;
  entregaMinutosMin: number | null;
  entregaMinutosMax: number | null;
  detalles: OrderDetailDTO[];
  createDate: string;
  fechaEstado: string;
};
