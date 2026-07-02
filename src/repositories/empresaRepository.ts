import { db } from "../db";
import { empresas } from "../db/schemas";
import { eq } from "drizzle-orm";

export const findAllEmpresas = async () => {
  return await db.select().from(empresas);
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
  const [empresa] = await db.insert(empresas).values(data).returning();

  return empresa;
};

export const updateEmpresaById = async (id: number, data: Record<string, unknown>) => {
  const [updated] = await db
    .update(empresas)
    .set(data)
    .where(eq(empresas.idEmpresa, id))
    .returning();

  return updated ?? null;
};

export const deleteEmpresaById = async (id: number) => {
  const [deleted] = await db
    .delete(empresas)
    .where(eq(empresas.idEmpresa, id))
    .returning();

  return deleted ?? null;
};
