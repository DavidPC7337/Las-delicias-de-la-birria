import { db } from "../db";
import { ordenes } from "../db/schemas";
import { eq, desc } from "drizzle-orm";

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
  idMesa?: number | null;
  idRepartidor?: number | null;
  idPromocion?: number | null;
  subtotal: string;
  descuento: string;
  total: string;
  tipoEntrega: string;
  estadoOrden?: string;
  numeroComensales?: number;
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

export const deleteOrderById = async (id: number) => {
  await db
    .delete(ordenes)
    .where(eq(ordenes.idOrden, id));
};
