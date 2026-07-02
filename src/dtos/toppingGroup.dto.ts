export type GrupoToppingDTO = {
  idGrupo: number;
  nombre: string;
  descripcion: string | null;
  maxSeleccionados: number;
  toppings?: ToppingDTO[];
};

export type ToppingDTO = {
  idTopping: number;
  idGrupo: number;
  nombre: string;
  descripcion: string | null;
  precioExtra: string;
  vigenciaHasta: string | null;
};
