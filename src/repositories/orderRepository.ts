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
  const [order] = await db.insert(ordenes).values(data).returning();
  return order;
};

export const updateOrderById = async (id: number, data: Record<string, unknown>) => {
  const [updated] = await db
    .update(ordenes)
    .set(data)
    .where(eq(ordenes.idOrden, id))
    .returning();
  return updated ?? null;
};

export const deleteOrderById = async (id: number) => {
  const [deleted] = await db
    .delete(ordenes)
    .where(eq(ordenes.idOrden, id))
    .returning();
  return deleted ?? null;
};
