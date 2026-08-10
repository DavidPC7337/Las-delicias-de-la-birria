import type { PromocionDTO, PromocionDetalleDTO, PromocionMultimediaDTO } from "../dtos/promocion.dto";

type PromocionMultimediaRow = {
  idPromocionMultimedia: number;
  idPromocion: number;
  nombre: string;
  descripcion: string | null;
  tipoArchivo: string;
  urlRecurso: string;
  altText: string | null;
  esPrincipal: boolean | null;
  createDate: Date;
  createUserId: number;
  updateDate: Date;
  updateUserId: number;
  rowId: number;
};

type PromocionDetalleRow = {
  idPromocionDetalle: number;
  idPromocion: number;
  idProducto: number | null;
  idCombo: number | null;
  cantidad: number;
  promocionesDetalles?: { idPromocionDetalle: number; idPromocion: number; idProducto: number | null; idCombo: number | null; cantidad: number };
  productos?: { nombre: string; precio?: string | number } | null;
  combos?: { nombre: string; precio?: string | number } | null;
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

type PromocionRow = {
  idPromocion: number;
  nombre: string;
  descripcion: string | null;
  tipoDescuento: string;
  valorDescuento: string;
  precioCalculado: number | string;
  vigenciaInicio: string | Date | null;
  vigenciaFin: string | Date | null;
  createDate: Date;
  createUserId: number;
  updateDate: Date;
  updateUserId: number;
  rowId: bigint | null;
  multimedia?: PromocionMultimediaRow[];
  detalles?: PromocionDetalleRow[];
};

const toMultimediaDTO = (mm: PromocionMultimediaRow): PromocionMultimediaDTO => ({
  idPromocionMultimedia: Number(mm.idPromocionMultimedia),
  idPromocion: Number(mm.idPromocion),
  nombre: mm.nombre,
  descripcion: mm.descripcion ?? null,
  tipoArchivo: mm.tipoArchivo,
  urlRecurso: mm.urlRecurso,
  altText: mm.altText ?? null,
  esPrincipal: mm.esPrincipal ?? false,
});

const toDetalleDTO = (det: PromocionDetalleRow): PromocionDetalleDTO => {
  const row = det.promocionesDetalles ?? det;
  const producto = det.productos;
  const combo = det.combos;
  const isProducto = row.idProducto != null;
  return {
    idPromocionDetalle: Number(row.idPromocionDetalle),
    idPromocion: Number(row.idPromocion),
    idProducto: row.idProducto ?? null,
    idCombo: row.idCombo ?? null,
    nombreItem: isProducto ? (producto?.nombre ?? "") : (combo?.nombre ?? ""),
    cantidad: Number(row.cantidad),
    tipo: isProducto ? "producto" : "combo",
    precioProducto: isProducto ? Number(producto?.precio ?? 0) : Number(combo?.precio ?? 0),
    toppingGroups: det.toppingGroups,
  };
};

export const toPromocionDTO = (promo: PromocionRow): PromocionDTO => {
  const multimediaList = promo.multimedia ?? [];
  const detallesList = promo.detalles ?? [];

  return {
    id: Number(promo.idPromocion),
    nombre: promo.nombre,
    descripcion: promo.descripcion ?? null,
    tipoDescuento: promo.tipoDescuento,
    valorDescuento: promo.valorDescuento,
    precioCalculado: Number(promo.precioCalculado) ?? 0,
    vigenciaInicio: promo.vigenciaInicio instanceof Date ? promo.vigenciaInicio.toISOString() : promo.vigenciaInicio ? String(promo.vigenciaInicio) : null,
    vigenciaFin: promo.vigenciaFin instanceof Date ? promo.vigenciaFin.toISOString() : promo.vigenciaFin ? String(promo.vigenciaFin) : null,
    multimedia: multimediaList.map(toMultimediaDTO),
    detalles: detallesList.map(toDetalleDTO),
  };
};
