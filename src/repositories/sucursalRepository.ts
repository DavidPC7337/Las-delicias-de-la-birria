import { db } from "../db";
import { sucursales } from "../db/schemas";
import { eq } from "drizzle-orm";

export const findAllSucursales = async () => {
  return await db.select().from(sucursales);
};

export const findSucursalesByEmpresaId = async (idEmpresa: number) => {
  return await db
    .select()
    .from(sucursales)
    .where(eq(sucursales.idEmpresa, idEmpresa));
};

export const findSucursalById = async (id: number) => {
  const [result] = await db
    .select()
    .from(sucursales)
    .where(eq(sucursales.idSucursal, id));

  return result ?? null;
};

export const insertSucursal = async (data: {
  idEmpresa: number;
  nombre: string;
  whatsapp: string;
  calle: string;
  colonia: string;
  codigoPostal: string;
  urlMaps?: string | null;
  estaActiva?: boolean;
  createUserId: number;
  updateUserId: number;
}) => {
  const [sucursal] = await db.insert(sucursales).values(data).returning();

  return sucursal;
};

export const updateSucursalById = async (id: number, data: Record<string, unknown>) => {
  const [updated] = await db
    .update(sucursales)
    .set(data)
    .where(eq(sucursales.idSucursal, id))
    .returning();

  return updated ?? null;
};

export const deleteSucursalById = async (id: number) => {
  const [deleted] = await db
    .delete(sucursales)
    .where(eq(sucursales.idSucursal, id))
    .returning();

  return deleted ?? null;
};
