import { db, neonSql } from "../db";
import { promocionesDetalles } from "../db/schemas";
import { eq } from "drizzle-orm";

export const findDetallesByPromocionId = async (promocionId: number) => {
  const rows = await db
    .select()
    .from(promocionesDetalles)
    .where(eq(promocionesDetalles.idPromocion, promocionId));
  return rows;
};

export const insertPromocionDetalle = async (data: {
  idPromocion: number;
  idProducto?: number | null;
  idCombo?: number | null;
  cantidad: number;
  createUserId: number;
  updateUserId: number;
}) => {
  const [result] = await db.insert(promocionesDetalles).values(data).returning();
  return result;
};

export const deleteDetallesByPromocionId = async (promocionId: number) => {
  try {
    const result = await neonSql`delete from promociones_detalles where id_promocion = ${promocionId}`;
    return result;
  } catch (err: any) {
    console.error("Error al eliminar detalles de promoción:", {
      promocionId,
      message: err.message,
      detail: err.detail,
      code: err.code,
      cause: err.cause?.message,
      causeDetail: err.cause?.detail,
    });
    throw err;
  }
};
