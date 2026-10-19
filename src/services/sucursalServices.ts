import { db } from "../db";
import { sucursales } from "../db/schemas";
import { eq } from "drizzle-orm";
import {
  findAllSucursales,
  findSucursalById,
  insertSucursal,
  updateSucursalById,
  deleteSucursalById,
} from "../repositories/sucursalRepository";
import { findEmpresaById } from "../repositories/empresaRepository";
import {
  findMultimediaBySucursalId,
  insertSucursalMultimedia,
  deleteMultimediaBySucursalId,
} from "../repositories/sucursalMultimediaRepository";
import type { ServiceResponse } from "../types/serviceResponsesTypes";
import type { SucursalDTO } from "../dtos/sucursal.dto";
import { toSucursalDTO } from "../mappers/sucursal.mapper";

export const getSucursales = async (): Promise<SucursalDTO[]> => {
  const results = await findAllSucursales();

  return Promise.all(
    results.map(async (s) => {
      const empresa = await findEmpresaById(s.idEmpresa);
      const multimedia = await findMultimediaBySucursalId(s.idSucursal);
      return toSucursalDTO({ ...s, empresas: empresa, multimedia });
    }),
  );
};

export const getSucursalesByEmpresaId = async (idEmpresa: number): Promise<SucursalDTO[]> => {
  const rows = await db
    .select()
    .from(sucursales)
    .where(eq(sucursales.idEmpresa, idEmpresa));

  return Promise.all(
    rows.map(async (s) => {
      const empresa = await findEmpresaById(s.idEmpresa);
      const multimedia = await findMultimediaBySucursalId(s.idSucursal);
      return toSucursalDTO({ ...s, empresas: empresa, multimedia });
    }),
  );
};


export const getSucursalById = async (id: number): Promise<SucursalDTO | null> => {
  const result = await findSucursalById(id);
  if (!result) return null;

  const empresa = await findEmpresaById(result.idEmpresa);
  const multimedia = await findMultimediaBySucursalId(id);
  return toSucursalDTO({ ...result, empresas: empresa, multimedia });
};

export const createSucursal = async (
  data: {
    idEmpresa: number;
    nombre: string;
    whatsapp: string;
    calle: string;
    colonia: string;
    codigoPostal: string;
    urlMaps?: string | null;
    estaActiva?: boolean;
    tiempoPreparacionMin?: number;
    minutosPorPedidoEnCola?: number;
    multimedia?: {
      urlRecurso: string;
      nombre: string;
      tipoArchivo: string;
      altText?: string | null;
      esPrincipal?: boolean;
    }[];
  },
  userId: number,
): Promise<SucursalDTO> => {
  const multimediaInput = data.multimedia ?? [];

  const sucursal = await insertSucursal({
    idEmpresa: data.idEmpresa,
    nombre: data.nombre,
    whatsapp: data.whatsapp,
    calle: data.calle,
    colonia: data.colonia,
    codigoPostal: data.codigoPostal,
    urlMaps: data.urlMaps ?? null,
    estaActiva: data.estaActiva ?? true,
    tiempoPreparacionMin: data.tiempoPreparacionMin,
    minutosPorPedidoEnCola: data.minutosPorPedidoEnCola,
    createUserId: userId,
    updateUserId: userId,
  });

  if (multimediaInput.length > 0) {
    for (const mm of multimediaInput) {
      await insertSucursalMultimedia({
        idSucursal: sucursal.idSucursal,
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

  const empresa = await findEmpresaById(sucursal.idEmpresa);
  const multimedia = await findMultimediaBySucursalId(sucursal.idSucursal);
  return toSucursalDTO({ ...sucursal, empresas: empresa, multimedia });
};

export const updateSucursal = async (
  id: number,
  data: Record<string, unknown>,
): Promise<ServiceResponse<SucursalDTO>> => {
  const existing = await findSucursalById(id);
  if (!existing) {
    return { success: false, error: "SUCURSAL_NOT_FOUND" };
  }

  const { multimedia: multimediaInput, ...sucursalData } = data;

  const updated = await updateSucursalById(id, sucursalData);
  if (!updated) {
    return { success: false, error: "SUCURSAL_NOT_FOUND" };
  }

  if (multimediaInput !== undefined) {
    await deleteMultimediaBySucursalId(id);
    if (Array.isArray(multimediaInput) && multimediaInput.length > 0) {
      for (const mm of multimediaInput) {
        await insertSucursalMultimedia({
          idSucursal: id,
          nombre: mm.nombre,
          tipoArchivo: mm.tipoArchivo,
          urlRecurso: mm.urlRecurso,
          altText: mm.altText ?? null,
          esPrincipal: mm.esPrincipal ?? multimediaInput.length === 1,
          createUserId: Number(data.updateUserId) || existing.createUserId,
          updateUserId: Number(data.updateUserId) || existing.updateUserId,
        });
      }
    }
  }

  const multimedia = await findMultimediaBySucursalId(id);
  const empresa = await findEmpresaById(updated.idEmpresa);
  return { success: true, data: toSucursalDTO({ ...updated, empresas: empresa, multimedia }) };
};

export const deleteSucursal = async (
  id: number,
): Promise<ServiceResponse<null>> => {
  const existing = await findSucursalById(id);
  if (!existing) {
    return { success: false, error: "SUCURSAL_NOT_FOUND" };
  }

  await deleteSucursalById(id);
  return { success: true, data: null };
};
