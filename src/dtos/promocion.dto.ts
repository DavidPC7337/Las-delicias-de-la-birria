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

export type PromocionDTO = {
  id: number;
  nombre: string;
  descripcion: string | null;
  tipoDescuento: string;
  valorDescuento: string;
  vigenciaInicio: string;
  vigenciaFin: string;
  multimedia: PromocionMultimediaDTO[];
};
