import type { GrupoToppingDTO, ToppingDTO } from "../dtos/toppingGroup.dto";

export const toGrupoDTO = (grupo: {
  idGrupo: number;
  nombre: string;
  descripcion: string | null;
  tipoCategoria: string;
  maxSeleccionados: number;
  toppings?: Array<{
    idTopping: number;
    idGrupo: number;
    nombre: string;
    descripcion: string | null;
    precioExtra: string;
    vigenciaHasta: string | null;
  }>;
}): GrupoToppingDTO => ({
  idGrupo: grupo.idGrupo,
  nombre: grupo.nombre,
  descripcion: grupo.descripcion ?? null,
  tipoCategoria: grupo.tipoCategoria ?? "comida",
  maxSeleccionados: grupo.maxSeleccionados ?? 0,
  toppings: grupo.toppings ? grupo.toppings.map(toToppingDTO) : undefined,
});

export const toToppingDTO = (topping: {
  idTopping: number;
  idGrupo: number;
  nombre: string;
  descripcion: string | null;
  precioExtra: string;
  vigenciaHasta: string | null;
}): ToppingDTO => ({
  idTopping: topping.idTopping,
  idGrupo: topping.idGrupo,
  nombre: topping.nombre,
  descripcion: topping.descripcion ?? null,
  precioExtra: topping.precioExtra,
  vigenciaHasta: topping.vigenciaHasta ?? null,
});
