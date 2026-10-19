import { db } from "../db";
import { sucursales } from "../db/schemas";
import { eq } from "drizzle-orm";

export const findAllSucursales = async () => {
  return db.select().from(sucursales);
};

export const findSucursalesByEmpresaId = async (idEmpresa: number) => {
  return db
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
  tiempoPreparacionMin?: number;
  minutosPorPedidoEnCola?: number;
  createUserId: number;
  updateUserId: number;
}) => {
  const [result] = await db.insert(sucursales).values(data).$returningId();
  const [sucursal] = await db.select().from(sucursales).where(eq(sucursales.idSucursal, result.idSucursal));
  return sucursal;
};

export const updateSucursalById = async (id: number, data: Record<string, unknown>) => {
  await db
    .update(sucursales)
    .set(data)
    .where(eq(sucursales.idSucursal, id));
  const [updated] = await db.select().from(sucursales).where(eq(sucursales.idSucursal, id));
  return updated ?? null;
};

export const deleteSucursalById = async (id: number) => {
  await db
    .delete(sucursales)
    .where(eq(sucursales.idSucursal, id));
};
