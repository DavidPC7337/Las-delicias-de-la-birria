import { db } from "../db";
import { detalleOrdenes } from "../db/schemas";
import { eq } from "drizzle-orm";

export const findDetallesByOrderId = async (idOrden: number) => {
  return db.query.detalleOrdenes.findMany({
    where: eq(detalleOrdenes.idOrden, idOrden),
    with: {
      producto: true,
      combo: true,
      topping: true,
    },
  });
};

export const findDetalleById = async (id: number) => {
  const [result] = await db
    .select()
    .from(detalleOrdenes)
    .where(eq(detalleOrdenes.idDetalle, id));
  return result ?? null;
};

export const insertDetalle = async (data: {
  idOrden: number;
  idProducto?: number | null;
  idCombo?: number | null;
  idTopping?: number | null;
  idDetallePadre?: number | null;
  cantidad: number;
  precioUnitario: string;
  subtotal: string;
  createUserId: number;
  updateUserId: number;
}) => {
  const [detalle] = await db.insert(detalleOrdenes).values(data).returning();
  return detalle;
};

export const updateDetalleById = async (id: number, data: Record<string, unknown>) => {
  const [updated] = await db
    .update(detalleOrdenes)
    .set(data)
    .where(eq(detalleOrdenes.idDetalle, id))
    .returning();
  return updated ?? null;
};

export const deleteDetallesByOrderId = async (idOrden: number) => {
  await db
    .delete(detalleOrdenes)
    .where(eq(detalleOrdenes.idOrden, idOrden));
};
