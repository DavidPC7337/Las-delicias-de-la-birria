import { db } from "../db";
import { ordenes } from "../db/schemas";
import { eq, desc, and, inArray, count } from "drizzle-orm";

export const findAllOrders = async () => {
  return db.select().from(ordenes).orderBy(desc(ordenes.idOrden));
};

export const findAllOrdersByClientId = async (clientId: number) => {
  return db
    .select()
    .from(ordenes)
    .where(eq(ordenes.idCliente, clientId))
    .orderBy(desc(ordenes.idOrden));
};

export const findOrderById = async (id: number) => {
  const [result] = await db
    .select()
    .from(ordenes)
    .where(eq(ordenes.idOrden, id));
  return result ?? null;
};

export const insertOrder = async (data: {
  idSucursal: number;
  idCliente: number;
  idDireccion?: number | null;
  direccionAlias?: string | null;
  direccionCalle?: string | null;
  direccionNumeroExterior?: string | null;
  direccionNumeroInterior?: string | null;
  direccionColonia?: string | null;
  direccionCodigoPostal?: string | null;
  direccionReferencias?: string | null;
  direccionUrlMaps?: string | null;
  idMesa?: number | null;
  idRepartidor?: number | null;
  idPromocion?: number | null;
  subtotal: string;
  descuento: string;
  total: string;
  tipoEntrega: string;
  estadoOrden?: string;
  numeroComensales?: number;
  entregaEstimada?: Date | null;
  createUserId: number;
  updateUserId: number;
}) => {
  const [result] = await db.insert(ordenes).values(data).$returningId();
  const [order] = await db.select().from(ordenes).where(eq(ordenes.idOrden, result.idOrden));
  return order;
};

export const updateOrderById = async (id: number, data: Record<string, unknown>) => {
  await db
    .update(ordenes)
    .set(data)
    .where(eq(ordenes.idOrden, id));
  const [updated] = await db.select().from(ordenes).where(eq(ordenes.idOrden, id));
  return updated ?? null;
};

export const countOrdersBySucursalAndEstados = async (
  idSucursal: number,
  estados: string[],
) => {
  const [result] = await db
    .select({ total: count() })
    .from(ordenes)
    .where(
      and(
        eq(ordenes.idSucursal, idSucursal),
        inArray(ordenes.estadoOrden, estados),
      ),
    );
  return Number(result?.total ?? 0);
};

export const deleteOrderById = async (id: number) => {
  await db
    .delete(ordenes)
    .where(eq(ordenes.idOrden, id));
};
