import type { GrupoToppingDTO, ToppingDTO } from "../dtos/toppingGroup.dto";

export const toGrupoDTO = (grupo: any): GrupoToppingDTO => ({
  idGrupo: grupo.idGrupo,
  nombre: grupo.nombre,
  descripcion: grupo.descripcion ?? null,
  maxSeleccionados: grupo.maxSeleccionados ?? 0,
  toppings: grupo.toppings ? grupo.toppings.map(toToppingDTO) : undefined,
});

export const toToppingDTO = (topping: any): ToppingDTO => ({
  idTopping: topping.idTopping,
  idGrupo: topping.idGrupo,
  nombre: topping.nombre,
  descripcion: topping.descripcion ?? null,
  precioExtra: topping.precioExtra,
  vigenciaHasta: topping.vigenciaHasta ?? null,
});
