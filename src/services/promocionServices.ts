import { findAllPromociones, findActivePromociones, findPromocionById, insertPromocion, updatePromocionById, deletePromocionById } from "../repositories/promocionRepository";
import { findMultimediaByPromocionId, insertPromocionMultimedia, deleteMultimediaByPromocionId } from "../repositories/promocionMultimediaRepository";
import type { ServiceResponse } from "../types/serviceResponsesTypes";
import type { PromocionDTO } from "../dtos/promocion.dto";
import { toPromocionDTO } from "../mappers/promocion.mapper";

const enrichWithRelations = async (promo: any) => {
  const multimedia = await findMultimediaByPromocionId(promo.idPromocion);
  return { ...promo, multimedia };
};

export const getPromociones = async (activeOnly = false) => {
  const results = activeOnly ? await findActivePromociones() : await findAllPromociones();
  const promos = await Promise.all(
    results.map(async (r) => {
      const enriched = await enrichWithRelations(r);
      return toPromocionDTO(enriched);
    }),
  );
  return promos;
};

export const getPromocionById = async (id: number) => {
  const result = await findPromocionById(id);
  if (!result) return null;
  const enriched = await enrichWithRelations(result);
  return toPromocionDTO(enriched);
};

export const createPromocion = async (
  data: {
    nombre: string;
    descripcion?: string | null;
    tipoDescuento: string;
    valorDescuento: string | number;
    vigenciaInicio: string;
    vigenciaFin: string;
    multimedia?: { urlRecurso: string; nombre: string; tipoArchivo: string; altText?: string | null; esPrincipal?: boolean }[];
  },
  userId: number,
) => {
  const multimediaInput = data.multimedia ?? [];

  const promo = await insertPromocion({
    nombre: data.nombre,
    descripcion: data.descripcion ?? null,
    tipoDescuento: data.tipoDescuento,
    valorDescuento: typeof data.valorDescuento === "number" ? String(data.valorDescuento) : data.valorDescuento,
    vigenciaInicio: new Date(data.vigenciaInicio),
    vigenciaFin: new Date(data.vigenciaFin),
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

  const enriched = await enrichWithRelations(promo);
  return toPromocionDTO(enriched);
};

export const updatePromocion = async (
  id: number,
  data: any,
): Promise<ServiceResponse<PromocionDTO>> => {
  const existing = await findPromocionById(id);
  if (!existing) {
    return { success: false, error: "PROMOCION_NOT_FOUND" };
  }

  const { multimedia: multimediaInput, ...promoData } = data;
  if (promoData.vigenciaInicio) promoData.vigenciaInicio = new Date(promoData.vigenciaInicio);
  if (promoData.vigenciaFin) promoData.vigenciaFin = new Date(promoData.vigenciaFin);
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
          createUserId: data.updateUserId ?? existing.createUserId,
          updateUserId: data.updateUserId ?? existing.createUserId,
        });
      }
    }
  }

  const enriched = await enrichWithRelations(updated);
  return { success: true, data: toPromocionDTO(enriched) };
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
