import type { ComboDTO, ComboDetalleDTO } from "../dtos/combo.dto";
import type { ComboMultimediaDTO } from "../dtos/comboMultimedia.dto";

const toMultimediaDTO = (mm: any): ComboMultimediaDTO => ({
  idComboMultimedia: Number(mm.idComboMultimedia),
  idCombo: Number(mm.idCombo),
  nombre: mm.nombre,
  descripcion: mm.descripcion ?? null,
  tipoArchivo: mm.tipoArchivo,
  urlRecurso: mm.urlRecurso,
  altText: mm.altText ?? null,
  esPrincipal: mm.esPrincipal ?? false,
});

const toDetalleDTO = (det: any): ComboDetalleDTO => ({
  idComboDetalle: Number(det.idComboDetalle),
  idCombo: Number(det.idCombo),
  idProducto: Number(det.idProducto),
  nombreProducto: det.producto?.nombre ?? "",
  cantidad: Number(det.cantidad),
  toppingGroups: det.toppingGroups,
});

export const toComboDTO = (combo: any): ComboDTO => {
  const multimediaList: any[] = combo.multimedia ?? [];
  const detallesList: any[] = combo.detalles ?? [];

  return {
    id: Number(combo.idCombo),
    nombre: combo.nombre,
    descripcion: combo.descripcion ?? null,
    precio: combo.precio,
    vigenciaHasta: combo.vigenciaHasta ?? null,
    multimedia: multimediaList.map(toMultimediaDTO),
    detalles: detallesList.map(toDetalleDTO),
  };
};
