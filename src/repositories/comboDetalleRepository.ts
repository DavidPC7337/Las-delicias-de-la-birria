import { db } from "../db";
import { comboDetalles, productos } from "../db/schemas";
import { eq } from "drizzle-orm";

export const findDetallesByComboId = async (comboId: number) => {
  return await db
    .select()
    .from(comboDetalles)
    .leftJoin(productos, eq(comboDetalles.idProducto, productos.idProducto))
    .where(eq(comboDetalles.idCombo, comboId));
};

export const insertComboDetalle = async (data: {
  idCombo: number;
  idProducto: number;
  cantidad: number;
  createUserId: number;
  updateUserId: number;
}) => {
  const [result] = await db.insert(comboDetalles).values(data).returning();
  return result;
};

export const deleteDetallesByComboId = async (comboId: number) => {
  await db
    .delete(comboDetalles)
    .where(eq(comboDetalles.idCombo, comboId));
};
