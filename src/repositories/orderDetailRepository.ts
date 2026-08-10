import { db } from "../db";
import { detalleOrdenes, productos, combos, toppings } from "../db/schemas";
import { eq, inArray } from "drizzle-orm";

export const findDetallesByOrderId = async (idOrden: number) => {
  const rows = await db
    .select()
    .from(detalleOrdenes)
    .where(eq(detalleOrdenes.idOrden, idOrden));

  const productIds = [...new Set(rows.map((r) => r.idProducto).filter((id): id is number => id != null))];
  const comboIds = [...new Set(rows.map((r) => r.idCombo).filter((id): id is number => id != null))];
  const toppingIds = [...new Set(rows.map((r) => r.idTopping).filter((id): id is number => id != null))];

  const [products, combosData, toppingsData] = await Promise.all([
    productIds.length > 0
      ? db.select().from(productos).where(inArray(productos.idProducto, productIds))
      : Promise.resolve([] as (typeof productos.$inferSelect)[]),
    comboIds.length > 0
      ? db.select().from(combos).where(inArray(combos.idCombo, comboIds))
      : Promise.resolve([] as (typeof combos.$inferSelect)[]),
    toppingIds.length > 0
      ? db.select().from(toppings).where(inArray(toppings.idTopping, toppingIds))
      : Promise.resolve([] as (typeof toppings.$inferSelect)[]),
  ]);

  const productMap = new Map(products.map((p) => [String(p.idProducto), p]));
  const comboMap = new Map(combosData.map((c) => [String(c.idCombo), c]));
  const toppingMap = new Map(toppingsData.map((t) => [String(t.idTopping), t]));

  return rows.map((r) => ({
    ...r,
    producto: r.idProducto != null ? productMap.get(String(r.idProducto)) ?? null : null,
    combo: r.idCombo != null ? comboMap.get(String(r.idCombo)) ?? null : null,
    topping: r.idTopping != null ? toppingMap.get(String(r.idTopping)) ?? null : null,
  }));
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
  estadoItem?: string;
  tipoItem?: string;
  createUserId: number;
  updateUserId: number;
}) => {
  const [result] = await db.insert(detalleOrdenes).values(data).$returningId();
  const [detalle] = await db.select().from(detalleOrdenes).where(eq(detalleOrdenes.idDetalle, result.idDetalle));
  return detalle;
};

export const updateDetalleById = async (id: number, data: Record<string, unknown>) => {
  await db
    .update(detalleOrdenes)
    .set(data)
    .where(eq(detalleOrdenes.idDetalle, id));
  const [updated] = await db.select().from(detalleOrdenes).where(eq(detalleOrdenes.idDetalle, id));
  return updated ?? null;
};

export const findDetallesByOrderIdWithCategory = async (idOrden: number) => {
  const rows = await findDetallesByOrderId(idOrden);
  return rows;
};

export const deleteDetallesByOrderId = async (idOrden: number) => {
  await db
    .delete(detalleOrdenes)
    .where(eq(detalleOrdenes.idOrden, idOrden));
};