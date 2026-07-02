import type { PromocionDTO, PromocionMultimediaDTO } from "../dtos/promocion.dto";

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

export const toPromocionDTO = (promo: any): PromocionDTO => {
  const multimediaList: any[] = promo.multimedia ?? [];

  return {
    id: Number(promo.idPromocion),
    nombre: promo.nombre,
    descripcion: promo.descripcion ?? null,
    tipoDescuento: promo.tipoDescuento,
    valorDescuento: promo.valorDescuento,
    vigenciaInicio: promo.vigenciaInicio,
    vigenciaFin: promo.vigenciaFin,
    multimedia: multimediaList.map(toMultimediaDTO),
  };
};
