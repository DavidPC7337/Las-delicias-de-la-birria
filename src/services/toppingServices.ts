import { db } from "../db";
import { toppings, gruposToppings } from "../db/schemas";
import { eq } from "drizzle-orm";
import {
  findAllGrupos,
  findGrupoById,
  insertGrupo,
  updateGrupo,
  deleteGrupo,
} from "../repositories/grupoToppingRepository";
import {
  findToppingsByGrupoId,
  findToppingById,
  insertTopping,
  updateTopping,
  deleteTopping,
} from "../repositories/toppingRepository";
import {
  findGruposByProductId,
  insertProductoGrupo,
  deleteProductoGrupo,
  deleteAllGruposByProductId,
} from "../repositories/productoGrupoToppingRepository";
import type { GrupoToppingDTO, ToppingDTO } from "../dtos/toppingGroup.dto";
import { toGrupoDTO, toToppingDTO } from "../mappers/topping.mapper";
import type { ServiceResponse } from "../types/serviceResponsesTypes";
import { findToppingsDisponiblesBySucursal, findSucursalesByTopping, setToppingSucursal } from "../repositories/toppingSucursalRepository";

// ── Grupo Topping ──

export const getAllGrupos = async (tipoCategoria?: string): Promise<GrupoToppingDTO[]> => {
  const grupos = await findAllGrupos(tipoCategoria);
  return Promise.all(
    grupos.map(async (g) => {
      const tops = await findToppingsByGrupoId(g.idGrupo);
      return toGrupoDTO({ ...g, toppings: tops });
    }),
  );
};

export const getGrupoById = async (id: number): Promise<GrupoToppingDTO | null> => {
  const grupo = await findGrupoById(id);
  if (!grupo) return null;
  const tops = await findToppingsByGrupoId(id);
  return toGrupoDTO({ ...grupo, toppings: tops });
};

export const createGrupo = async (
  data: {
    nombre: string;
    descripcion?: string | null;
    tipoCategoria?: string;
    maxSeleccionados?: number;
  },
  userId: number,
): Promise<GrupoToppingDTO> => {
  const grupo = await insertGrupo({
    nombre: data.nombre,
    descripcion: data.descripcion ?? null,
    tipoCategoria: data.tipoCategoria ?? "comida",
    maxSeleccionados: data.maxSeleccionados ?? 0,
    createUserId: userId,
    updateUserId: userId,
  });
  return toGrupoDTO({ ...grupo, toppings: [] });
};

export const editGrupo = async (
  id: number,
  data: Partial<{
    nombre: string;
    descripcion: string | null;
    tipoCategoria: string;
    maxSeleccionados: number;
  }>,
  userId: number,
): Promise<ServiceResponse<GrupoToppingDTO>> => {
  const existing = await findGrupoById(id);
  if (!existing) return { success: false, error: "GRUPO_NOT_FOUND" };

  const updated = await updateGrupo(id, { ...data, updateUserId: userId, updateDate: new Date() });
  if (!updated) return { success: false, error: "GRUPO_NOT_FOUND" };

  const tops = await findToppingsByGrupoId(id);
  return { success: true, data: toGrupoDTO({ ...updated, toppings: tops }) };
};

export const removeGrupo = async (id: number): Promise<ServiceResponse<null>> => {
  const existing = await findGrupoById(id);
  if (!existing) return { success: false, error: "GRUPO_NOT_FOUND" };
  await deleteGrupo(id);
  return { success: true, data: null };
};

// ── Topping ──

export const getToppingsByGrupo = async (grupoId: number, idSucursal?: number): Promise<ToppingDTO[]> => {
  const tops = await findToppingsByGrupoId(grupoId);

  if (!idSucursal) return tops.map(toToppingDTO);

  const allowedIds = new Set(await findToppingsDisponiblesBySucursal(idSucursal));
  return tops.filter((t) => allowedIds.has(Number(t.idTopping))).map(toToppingDTO);
};

export const setToppingDisponibilidad = async (
  idTopping: number,
  idSucursales: number[],
  userId: number,
) => {
  await setToppingSucursal(idTopping, idSucursales, userId);
};

export const getToppingDisponibilidad = async (idTopping: number) => {
  return findSucursalesByTopping(idTopping);
};

export const createTopping = async (
  data: {
    idGrupo: number;
    nombre: string;
    descripcion?: string | null;
    precioExtra?: string | number;
    vigenciaHasta?: string | null;
  },
  userId: number,
): Promise<ServiceResponse<ToppingDTO>> => {
  const grupo = await findGrupoById(data.idGrupo);
  if (!grupo) return { success: false, error: "GRUPO_NOT_FOUND" };

  const topping = await insertTopping({
    idGrupo: data.idGrupo,
    nombre: data.nombre,
    descripcion: data.descripcion ?? null,
    precioExtra: typeof data.precioExtra === "number" ? String(data.precioExtra) : (data.precioExtra ?? "0"),
    vigenciaHasta: data.vigenciaHasta ?? null,
    createUserId: userId,
    updateUserId: userId,
  });
  return { success: true, data: toToppingDTO(topping) };
};

export const editTopping = async (
  id: number,
  data: Partial<{
    idGrupo: number;
    nombre: string;
    descripcion: string | null;
    precioExtra: string | number;
    vigenciaHasta: string | null;
  }>,
  userId: number,
): Promise<ServiceResponse<ToppingDTO>> => {
  const existing = await findToppingById(id);
  if (!existing) return { success: false, error: "TOPPING_NOT_FOUND" };

  const dbData: Record<string, unknown> = { ...data, updateUserId: userId, updateDate: new Date() };
  if (dbData.precioExtra !== undefined) {
    dbData.precioExtra = typeof dbData.precioExtra === "number" ? String(dbData.precioExtra) : dbData.precioExtra;
  }
  const updated = await updateTopping(id, dbData);
  if (!updated) return { success: false, error: "TOPPING_NOT_FOUND" };

  return { success: true, data: toToppingDTO(updated) };
};

export const removeTopping = async (id: number): Promise<ServiceResponse<null>> => {
  const existing = await findToppingById(id);
  if (!existing) return { success: false, error: "TOPPING_NOT_FOUND" };
  await deleteTopping(id);
  return { success: true, data: null };
};

// ── Producto-Grupo assignment ──

export const getGruposByProduct = async (productId: number): Promise<GrupoToppingDTO[]> => {
  const rels = await findGruposByProductId(productId);
  const grupos: GrupoToppingDTO[] = [];
  for (const rel of rels) {
    const grupo = await findGrupoById(rel.idGrupo);
    if (grupo) {
      const tops = await findToppingsByGrupoId(grupo.idGrupo);
      grupos.push(toGrupoDTO({ ...grupo, toppings: tops }));
    }
  }
  return grupos;
};

export const assignGrupoToProduct = async (
  productId: number,
  grupoId: number,
  userId: number,
): Promise<ServiceResponse<null>> => {
  const existing = await findGrupoById(grupoId);
  if (!existing) return { success: false, error: "GRUPO_NOT_FOUND" };

  const already = await findGruposByProductId(productId);
  if (already.some((r) => r.idGrupo === grupoId)) {
    return { success: false, error: "GRUPO_ALREADY_ASSIGNED" };
  }

  await insertProductoGrupo({
    idProducto: productId,
    idGrupo: grupoId,
    createUserId: userId,
    updateUserId: userId,
  });
  return { success: true, data: null };
};

export const removeGrupoFromProduct = async (
  productId: number,
  grupoId: number,
): Promise<ServiceResponse<null>> => {
  await deleteProductoGrupo(productId, grupoId);
  return { success: true, data: null };
};

export const syncGruposForProduct = async (
  productId: number,
  grupoIds: number[],
  userId: number,
): Promise<ServiceResponse<null>> => {
  await deleteAllGruposByProductId(productId);
  for (const grupoId of grupoIds) {
    await insertProductoGrupo({
      idProducto: productId,
      idGrupo: grupoId,
      createUserId: userId,
      updateUserId: userId,
    });
  }
  return { success: true, data: null };
};
