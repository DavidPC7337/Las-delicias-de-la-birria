import type { ComboDTO, ComboDetalleDTO } from "../dtos/combo.dto";
import type { ComboMultimediaDTO } from "../dtos/comboMultimedia.dto";

type ComboMultimediaRow = {
  idComboMultimedia: number;
  idCombo: number;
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
  rowId: bigint | null;
};

type ComboDetalleRow = {
  idComboDetalle: number;
  idCombo: number;
  idProducto: number;
  cantidad: number;
  producto?: { nombre: string; precio?: string | number } | null;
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

type ComboRow = {
  idCombo: number;
  nombre: string;
  descripcion: string | null;
  precio: string;
  vigenciaHasta: string | Date | null;
  createDate: Date;
  createUserId: number;
  updateDate: Date;
  updateUserId: number;
  rowId: bigint | null;
  multimedia?: ComboMultimediaRow[];
  detalles?: ComboDetalleRow[];
};

const toMultimediaDTO = (mm: ComboMultimediaRow): ComboMultimediaDTO => ({
  idComboMultimedia: Number(mm.idComboMultimedia),
  idCombo: Number(mm.idCombo),
  nombre: mm.nombre,
  descripcion: mm.descripcion ?? null,
  tipoArchivo: mm.tipoArchivo,
  urlRecurso: mm.urlRecurso,
  altText: mm.altText ?? null,
  esPrincipal: mm.esPrincipal ?? false,
});

const toDetalleDTO = (det: ComboDetalleRow): ComboDetalleDTO => ({
  idComboDetalle: Number(det.idComboDetalle),
  idCombo: Number(det.idCombo),
  idProducto: Number(det.idProducto),
  nombreProducto: det.producto?.nombre ?? "",
  cantidad: Number(det.cantidad),
  precioProducto: Number(det.producto?.precio ?? 0),
  toppingGroups: det.toppingGroups,
});

const toDateStr = (v: string | Date | null | undefined): string | null => {
  if (v == null) return null;
  if (v instanceof Date) return v.toISOString().split("T")[0];
  return v;
};

export const toComboDTO = (combo: ComboRow): ComboDTO => {
  const multimediaList = combo.multimedia ?? [];
  const detallesList = combo.detalles ?? [];

  return {
    id: Number(combo.idCombo),
    nombre: combo.nombre,
    descripcion: combo.descripcion ?? null,
    precio: combo.precio,
    vigenciaHasta: toDateStr(combo.vigenciaHasta),
    multimedia: multimediaList.map(toMultimediaDTO),
    detalles: detallesList.map(toDetalleDTO),
  };
};
