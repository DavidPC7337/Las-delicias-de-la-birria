import type { ComboMultimediaDTO } from "./comboMultimedia.dto";

export type ComboDetalleDTO = {
  idComboDetalle: number;
  idCombo: number;
  idProducto: number;
  nombreProducto: string;
  cantidad: number;
};

export type ComboDTO = {
  id: number;
  nombre: string;
  descripcion: string | null;
  precio: string;
  vigenciaHasta: string | null;
  multimedia: ComboMultimediaDTO[];
  detalles: ComboDetalleDTO[];
};
