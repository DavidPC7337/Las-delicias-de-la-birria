import { findAllPromociones, findActivePromociones, findPromocionById, insertPromocion, updatePromocionById, deletePromocionById } from "../repositories/promocionRepository";
import { findMultimediaByPromocionId, insertPromocionMultimedia, deleteMultimediaByPromocionId } from "../repositories/promocionMultimediaRepository";
import { findDetallesByPromocionId, insertPromocionDetalle, deleteDetallesByPromocionId } from "../repositories/promocionesDetalleRepository";
import type { ServiceResponse } from "../types/serviceResponsesTypes";
import type { PromocionDTO } from "../dtos/promocion.dto";
import { toPromocionDTO } from "../mappers/promocion.mapper";
import { logger } from "./loggerService";

import { findProductById } from "../repositories/productRepository";
import { findComboById } from "../repositories/comboRepository";
import { getGruposByProduct } from "./toppingServices";
import { findPromocionesDisponiblesBySucursal, findSucursalesByPromocion, setPromocionSucursal } from "../repositories/promocionSucursalRepository";

const enrichWithRelations = async <T extends { idPromocion: number; tipoDescuento: string; valorDescuento: string }>(promo: T) => {
  const multimedia = await findMultimediaByPromocionId(promo.idPromocion);
  let detalles: Array<Record<string, unknown>> = [];
  let subtotal = 0;
  try {
    const detallesRaw = await findDetallesByPromocionId(promo.idPromocion);
    detalles = await Promise.all(detallesRaw.map(async (d: Record<string, unknown>) => {
      const item = { ...d };
      if (d.idProducto != null) {
        const prod = await findProductById(Number(d.idProducto));
        item.productos = prod?.productos ?? prod ?? null;
        const precio = Number((prod?.productos ?? prod)?.precio ?? 0);
        subtotal += precio * Number(d.cantidad);
        const toppingGroups = await getGruposByProduct(Number(d.idProducto));
        item.toppingGroups = toppingGroups.length > 0 ? toppingGroups : undefined;
      }
      if (d.idCombo != null) {
        const comb = await findComboById(Number(d.idCombo));
        item.combos = comb ?? null;
        const precio = Number(comb?.precio ?? 0);
        subtotal += precio * Number(d.cantidad);
      }
      return item;
    }));
  } catch (e) {
    logger.error("Error al cargar detalles de promoción:", e);
  }

  let precioCalculado = 0;
  if (promo.tipoDescuento === "Porcentaje") {
    precioCalculado = subtotal * (1 - Number(promo.valorDescuento) / 100);
  } else {
    precioCalculado = Number(promo.valorDescuento);
  }

  return { ...promo, multimedia, detalles, precioCalculado };
};

export const getPromociones = async (activeOnly = false, idSucursal?: number) => {
  const results = activeOnly ? await findActivePromociones() : await findAllPromociones();

  let allowedIds: Set<number> | null = null;
  if (idSucursal) {
    const ids = await findPromocionesDisponiblesBySucursal(idSucursal);
    allowedIds = new Set(ids);
  }

  const promos = await Promise.all(
    results.map(async (r) => {
      if (allowedIds && !allowedIds.has(Number(r.idPromocion))) return null;
      const enriched = await enrichWithRelations(r);
      return toPromocionDTO(enriched as unknown as Parameters<typeof toPromocionDTO>[0]);
    }),
  );
  return promos.filter(Boolean) as PromocionDTO[];
};

export const setPromocionDisponibilidad = async (
  idPromocion: number,
  idSucursales: number[],
  userId: number,
) => {
  await setPromocionSucursal(idPromocion, idSucursales, userId);
};

export const getPromocionDisponibilidad = async (idPromocion: number) => {
  return findSucursalesByPromocion(idPromocion);
};

export const getPromocionById = async (id: number) => {
  const result = await findPromocionById(id);
  if (!result) return null;
  const enriched = await enrichWithRelations(result);
  return toPromocionDTO(enriched as unknown as Parameters<typeof toPromocionDTO>[0]);
};

export const createPromocion = async (
  data: {
    nombre: string;
    descripcion?: string | null;
    tipoDescuento: string;
    valorDescuento: string | number;
    vigenciaInicio?: string | null;
    vigenciaFin?: string | null;
    multimedia?: { urlRecurso: string; nombre: string; tipoArchivo: string; altText?: string | null; esPrincipal?: boolean }[];
    detalles?: { idProducto?: number | null; idCombo?: number | null; cantidad: number }[];
  },
  userId: number,
) => {
  const multimediaInput = data.multimedia ?? [];
  const detallesInput = data.detalles ?? [];

  const promo = await insertPromocion({
    nombre: data.nombre,
    descripcion: data.descripcion ?? null,
    tipoDescuento: data.tipoDescuento,
    valorDescuento: typeof data.valorDescuento === "number" ? String(data.valorDescuento) : data.valorDescuento,
    vigenciaInicio: data.vigenciaInicio ? new Date(data.vigenciaInicio) : null,
    vigenciaFin: data.vigenciaFin ? new Date(data.vigenciaFin) : null,
    createUserId: userId,
    updateUserId: userId,
  });

  if (multimediaInput.length > 0) {
    for (const mm of multimediaInput) {
      await insertPromocionMultimedia({
        idPromocion: promo.idPromocion,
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
    await insertPromocionDetalle({
      idPromocion: promo.idPromocion,
      idProducto: det.idProducto ?? null,
      idCombo: det.idCombo ?? null,
      cantidad: det.cantidad,
      createUserId: userId,
      updateUserId: userId,
    });
  }

  const enriched = await enrichWithRelations(promo);
  return toPromocionDTO(enriched as unknown as Parameters<typeof toPromocionDTO>[0]);
};

export const updatePromocion = async (
  id: number,
  data: Record<string, unknown>,
): Promise<ServiceResponse<PromocionDTO>> => {
  const existing = await findPromocionById(id);
  if (!existing) {
    return { success: false, error: "PROMOCION_NOT_FOUND" };
  }

  const { multimedia: multimediaInput, detalles: detallesInput, ...promoData } = data;
  if (promoData.vigenciaInicio) {
    const d = new Date(String(promoData.vigenciaInicio));
    promoData.vigenciaInicio = isNaN(d.getTime()) ? null : d;
  } else if (promoData.vigenciaInicio === null || promoData.vigenciaInicio === "") {
    promoData.vigenciaInicio = null;
  }
  if (promoData.vigenciaFin) {
    const d = new Date(String(promoData.vigenciaFin));
    promoData.vigenciaFin = isNaN(d.getTime()) ? null : d;
  } else if (promoData.vigenciaFin === null || promoData.vigenciaFin === "") {
    promoData.vigenciaFin = null;
  }
  const updated = await updatePromocionById(id, promoData);
  if (!updated) {
    return { success: false, error: "PROMOCION_NOT_FOUND" };
  }

  if (multimediaInput !== undefined) {
    await deleteMultimediaByPromocionId(id);
    if (Array.isArray(multimediaInput) && multimediaInput.length > 0) {
      for (const mm of multimediaInput) {
        await insertPromocionMultimedia({
          idPromocion: id,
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
    await deleteDetallesByPromocionId(id);
    if (Array.isArray(detallesInput) && detallesInput.length > 0) {
      for (const det of detallesInput) {
        await insertPromocionDetalle({
          idPromocion: id,
          idProducto: det.idProducto ?? null,
          idCombo: det.idCombo ?? null,
          cantidad: det.cantidad,
          createUserId: Number(data.updateUserId) || existing.createUserId,
          updateUserId: Number(data.updateUserId) || existing.createUserId,
        });
      }
    }
  }

  const enriched = await enrichWithRelations(updated);
  return { success: true, data: toPromocionDTO(enriched as unknown as Parameters<typeof toPromocionDTO>[0]) };
};

export const deletePromocion = async (
  id: number,
): Promise<ServiceResponse<null>> => {
  const existing = await findPromocionById(id);
  if (!existing) {
    return { success: false, error: "PROMOCION_NOT_FOUND" };
  }
  await deletePromocionById(id);
  return { success: true, data: null };
};
