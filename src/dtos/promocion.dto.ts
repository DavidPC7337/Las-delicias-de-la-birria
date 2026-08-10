export type PromocionMultimediaDTO = {
  idPromocionMultimedia: number;
  idPromocion: number;
  nombre: string;
  descripcion: string | null;
  tipoArchivo: string;
  urlRecurso: string;
  altText: string | null;
  esPrincipal: boolean;
};

export type PromocionDetalleDTO = {
  idPromocionDetalle: number;
  idPromocion: number;
  idProducto: number | null;
  idCombo: number | null;
  nombreItem: string;
  cantidad: number;
  tipo: "producto" | "combo";
  precioProducto: number;
  toppingGroups?: {
    idGrupo: number;
    nombre: string;
    descripcion: string | null;
    maxSeleccionados: number;
    toppings: {
      idTopping: number;
      nombre: string;
      precioExtra: string;
    }[];
  }[];
};

export type PromocionDTO = {
  id: number;
  nombre: string;
  descripcion: string | null;
  tipoDescuento: string;
  valorDescuento: string;
  precioCalculado: number;
  vigenciaInicio: string | null;
  vigenciaFin: string | null;
  multimedia: PromocionMultimediaDTO[];
  detalles: PromocionDetalleDTO[];
};
