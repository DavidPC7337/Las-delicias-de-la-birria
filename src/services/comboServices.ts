import { findAllCombos, findComboById, insertCombo, updateComboById, deleteComboById } from "../repositories/comboRepository";
import { findMultimediaByComboId, insertComboMultimedia, deleteMultimediaByComboId } from "../repositories/comboMultimediaRepository";
import { findDetallesByComboId, insertComboDetalle, deleteDetallesByComboId } from "../repositories/comboDetalleRepository";
import type { ServiceResponse } from "../types/serviceResponsesTypes";
import type { ComboDTO } from "../dtos/combo.dto";
import { toComboDTO } from "../mappers/combo.mapper";
import { getGruposByProduct } from "./toppingServices";
import { findCombosDisponiblesBySucursal, findSucursalesByCombo, setComboSucursal } from "../repositories/comboSucursalRepository";

const enrichWithRelations = async <T extends { idCombo: number }>(combo: T) => {
  const multimedia = await findMultimediaByComboId(combo.idCombo);
  const detallesRaw = await findDetallesByComboId(combo.idCombo);
  const detalles = await Promise.all(detallesRaw.map(async (d: Record<string, unknown>) => {
    const detalleRow = (d.combo_detalles ?? d.comboDetalles) as Record<string, unknown> | undefined;
    const item: Record<string, unknown> = { ...detalleRow, producto: d.productos };
    if (detalleRow?.idProducto != null) {
      const toppingGroups = await getGruposByProduct(Number(detalleRow.idProducto));
      item.toppingGroups = toppingGroups.length > 0 ? toppingGroups : undefined;
    }
    return item;
  }));
  return { ...combo, multimedia, detalles };
};

export const getCombos = async (idSucursal?: number) => {
  const results = await findAllCombos();

  let allowedIds: Set<number> | null = null;
  if (idSucursal) {
    const ids = await findCombosDisponiblesBySucursal(idSucursal);
    allowedIds = new Set(ids);
  }

  const combos = await Promise.all(
    results.map(async (r) => {
      if (allowedIds && !allowedIds.has(Number(r.idCombo))) return null;
      const enriched = await enrichWithRelations(r);
      return toComboDTO(enriched as Parameters<typeof toComboDTO>[0]);
    }),
  );
  return combos.filter(Boolean) as ComboDTO[];
};

export const setComboDisponibilidad = async (
  idCombo: number,
  idSucursales: number[],
  userId: number,
) => {
  await setComboSucursal(idCombo, idSucursales, userId);
};

export const getComboDisponibilidad = async (idCombo: number) => {
  return findSucursalesByCombo(idCombo);
};

export const getComboById = async (id: number) => {
  const result = await findComboById(id);
  if (!result) return null;
  const enriched = await enrichWithRelations(result);
  return toComboDTO(enriched as Parameters<typeof toComboDTO>[0]);
};

export const createCombo = async (
  data: {
    nombre: string;
    descripcion: string;
    precio: string | number;
    vigenciaHasta?: string | null;
    multimedia?: { urlRecurso: string; nombre: string; tipoArchivo: string; altText?: string | null; esPrincipal?: boolean }[];
    detalles: { idProducto: number; cantidad: number }[];
  },
  userId: number,
) => {
  const multimediaInput = data.multimedia ?? [];
  const detallesInput = data.detalles ?? [];

  const combo = await insertCombo({
    nombre: data.nombre,
    descripcion: data.descripcion,
    precio: typeof data.precio === "number" ? String(data.precio) : data.precio,
    vigenciaHasta: data.vigenciaHasta,
    createUserId: userId,
    updateUserId: userId,
  });

  if (multimediaInput.length > 0) {
    for (const mm of multimediaInput) {
      await insertComboMultimedia({
        idCombo: combo.idCombo,
        nombre: mm.nombre,
        tipoArchivo: mm.tipoArchivo,
        urlRecurso: mm.urlRecurso,
        altText: mm.altText ?? null,
        esPrincipal: mm.esPrincipal ?? multimediaInput.length === 1,
        createUserId: userId,
        updateUserId: userId,
      });
    }
  }

  for (const det of detallesInput) {
    await insertComboDetalle({
      idCombo: combo.idCombo,
      idProducto: det.idProducto,
      cantidad: det.cantidad,
      createUserId: userId,
      updateUserId: userId,
    });
  }

  const enriched = await enrichWithRelations(combo);
  return toComboDTO(enriched as Parameters<typeof toComboDTO>[0]);
};

export const updateCombo = async (
  id: number,
  data: Record<string, unknown>,
): Promise<ServiceResponse<ComboDTO>> => {
  const existing = await findComboById(id);
  if (!existing) {
    return { success: false, error: "COMBO_NOT_FOUND" };
  }

  const { multimedia: multimediaInput, detalles: detallesInput, ...comboData } = data;
  const updated = await updateComboById(id, comboData);
  if (!updated) {
    return { success: false, error: "COMBO_NOT_FOUND" };
  }

  if (multimediaInput !== undefined) {
    await deleteMultimediaByComboId(id);
    if (Array.isArray(multimediaInput) && multimediaInput.length > 0) {
      for (const mm of multimediaInput) {
        await insertComboMultimedia({
          idCombo: id,
          nombre: mm.nombre,
          tipoArchivo: mm.tipoArchivo,
          urlRecurso: mm.urlRecurso,
          altText: mm.altText ?? null,
          esPrincipal: mm.esPrincipal ?? multimediaInput.length === 1,
          createUserId: Number(data.updateUserId) || existing.createUserId,
          updateUserId: Number(data.updateUserId) || existing.createUserId,
        });
      }
    }
  }

  if (detallesInput !== undefined) {
    await deleteDetallesByComboId(id);
    if (Array.isArray(detallesInput) && detallesInput.length > 0) {
      for (const det of detallesInput) {
        await insertComboDetalle({
          idCombo: id,
          idProducto: det.idProducto,
          cantidad: det.cantidad,
          createUserId: Number(data.updateUserId) || existing.createUserId,
          updateUserId: Number(data.updateUserId) || existing.createUserId,
        });
      }
    }
  }

  const enriched = await enrichWithRelations(updated);
  return { success: true, data: toComboDTO(enriched as Parameters<typeof toComboDTO>[0]) };
};

export const deleteCombo = async (
  id: number,
): Promise<ServiceResponse<null>> => {
  const existing = await findComboById(id);
  if (!existing) {
    return { success: false, error: "COMBO_NOT_FOUND" };
  }
  await deleteComboById(id);
  return { success: true, data: null };
};
