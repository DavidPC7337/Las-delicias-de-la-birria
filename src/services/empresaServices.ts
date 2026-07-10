import { db } from "../db";
import { sucursalMultimedia } from "../db/schemas";
import { eq } from "drizzle-orm";
import {
  findAllEmpresas,
  findEmpresaById,
  insertEmpresa,
  updateEmpresaById,
  deleteEmpresaById,
} from "../repositories/empresaRepository";
import { findSucursalesByEmpresaId } from "../repositories/sucursalRepository";
import type { ServiceResponse } from "../types/serviceResponsesTypes";
import type { EmpresaDTO } from "../dtos/empresa.dto";
import { toEmpresaDTO } from "../mappers/empresa.mapper";
import { toSucursalDTO } from "../mappers/sucursal.mapper";

const enrichWithSucursales = async <T extends { idEmpresa: number }>(empresa: T) => {
  const sucursalesRows = await findSucursalesByEmpresaId(empresa.idEmpresa);

  const sucursales = await Promise.all(
    sucursalesRows.map(async (s) => {
      const multimedia = await db
        .select()
        .from(sucursalMultimedia)
        .where(eq(sucursalMultimedia.idSucursal, s.idSucursal));
      return toSucursalDTO({ ...s, multimedia });
    }),
  );

  return { ...empresa, sucursales };
};

export const getEmpresas = async (): Promise<EmpresaDTO[]> => {
  const results = await findAllEmpresas();

  return Promise.all(results.map((e) => enrichWithSucursales(e).then((enriched) => toEmpresaDTO(enriched as unknown as Parameters<typeof toEmpresaDTO>[0]))));
};

export const getEmpresaById = async (id: number): Promise<EmpresaDTO | null> => {
  const result = await findEmpresaById(id);
  if (!result) return null;

  const enriched = await enrichWithSucursales(result);
  return toEmpresaDTO(enriched as unknown as Parameters<typeof toEmpresaDTO>[0]);
};

export const createEmpresa = async (
  data: {
    nombreComercial: string;
    razonSocial?: string | null;
    rfc?: string | null;
    whatsapp: string;
    domicilioFiscal?: string | null;
  },
  userId: number,
): Promise<EmpresaDTO> => {
  const empresa = await insertEmpresa({
    ...data,
    createUserId: userId,
    updateUserId: userId,
  });

  return toEmpresaDTO({ ...empresa, sucursales: [] } as unknown as Parameters<typeof toEmpresaDTO>[0]);
};

export const updateEmpresa = async (
  id: number,
  data: Record<string, unknown>,
): Promise<ServiceResponse<EmpresaDTO>> => {
  const existing = await findEmpresaById(id);
  if (!existing) {
    return { success: false, error: "EMPRESA_NOT_FOUND" };
  }

  const updated = await updateEmpresaById(id, data);
  if (!updated) {
    return { success: false, error: "EMPRESA_NOT_FOUND" };
  }

  const enriched = await enrichWithSucursales(updated);
  return { success: true, data: toEmpresaDTO(enriched as unknown as Parameters<typeof toEmpresaDTO>[0]) };
};

export const deleteEmpresa = async (
  id: number,
): Promise<ServiceResponse<null>> => {
  const existing = await findEmpresaById(id);
  if (!existing) {
    return { success: false, error: "EMPRESA_NOT_FOUND" };
  }

  await deleteEmpresaById(id);
  return { success: true, data: null };
};
