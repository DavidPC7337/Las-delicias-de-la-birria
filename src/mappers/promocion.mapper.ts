import type { PromocionDTO, PromocionDetalleDTO, PromocionMultimediaDTO } from "../dtos/promocion.dto";

const toMultimediaDTO = (mm: any): PromocionMultimediaDTO => ({
  idPromocionMultimedia: Number(mm.idPromocionMultimedia),
  idPromocion: Number(mm.idPromocion),
  nombre: mm.nombre,
  descripcion: mm.descripcion ?? null,
  tipoArchivo: mm.tipoArchivo,
  urlRecurso: mm.urlRecurso,
  altText: mm.altText ?? null,
  esPrincipal: mm.esPrincipal ?? false,
});

const toDetalleDTO = (det: any): PromocionDetalleDTO => {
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
    toppingGroups: det.toppingGroups,
  };
};

export const toPromocionDTO = (promo: any): PromocionDTO => {
  const multimediaList: any[] = promo.multimedia ?? [];
  const detallesList: any[] = promo.detalles ?? [];

  return {
    id: Number(promo.idPromocion),
    nombre: promo.nombre,
    descripcion: promo.descripcion ?? null,
    tipoDescuento: promo.tipoDescuento,
    valorDescuento: promo.valorDescuento,
    precioCalculado: Number(promo.precioCalculado) ?? 0,
    vigenciaInicio: promo.vigenciaInicio,
    vigenciaFin: promo.vigenciaFin,
    multimedia: multimediaList.map(toMultimediaDTO),
    detalles: detallesList.map(toDetalleDTO),
  };
};
