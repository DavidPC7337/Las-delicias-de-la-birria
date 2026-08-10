import type { GrupoToppingDTO, ToppingDTO } from "../dtos/toppingGroup.dto";

const toDateStr = (v: string | Date | null | undefined): string | null => {
  if (v == null) return null;
  if (v instanceof Date) return v.toISOString().split("T")[0];
  return v;
};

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
    vigenciaHasta: string | Date | null;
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
  vigenciaHasta: string | Date | null;
}): ToppingDTO => ({
  idTopping: topping.idTopping,
  idGrupo: topping.idGrupo,
  nombre: topping.nombre,
  descripcion: topping.descripcion ?? null,
  precioExtra: topping.precioExtra,
  vigenciaHasta: toDateStr(topping.vigenciaHasta),
});
