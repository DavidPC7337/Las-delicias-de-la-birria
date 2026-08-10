import { db } from "../db";
import { empresas } from "../db/schemas";
import { eq } from "drizzle-orm";

export const findAllEmpresas = async () => {
  return db.select().from(empresas);
};

export const findEmpresaById = async (id: number) => {
  const [result] = await db
    .select()
    .from(empresas)
    .where(eq(empresas.idEmpresa, id));

  return result ?? null;
};

export const insertEmpresa = async (data: {
  nombreComercial: string;
  razonSocial?: string | null;
  rfc?: string | null;
  whatsapp: string;
  domicilioFiscal?: string | null;
  createUserId: number;
  updateUserId: number;
}) => {
  const [result] = await db.insert(empresas).values(data).$returningId();
  const [empresa] = await db.select().from(empresas).where(eq(empresas.idEmpresa, result.idEmpresa));
  return empresa;
};

export const updateEmpresaById = async (id: number, data: Record<string, unknown>) => {
  await db
    .update(empresas)
    .set(data)
    .where(eq(empresas.idEmpresa, id));
  const [updated] = await db.select().from(empresas).where(eq(empresas.idEmpresa, id));
  return updated ?? null;
};

export const deleteEmpresaById = async (id: number) => {
  await db
    .delete(empresas)
    .where(eq(empresas.idEmpresa, id));
};
