import { db, neonSql } from "../db";
import { promocionesDetalles } from "../db/schemas";
import { eq } from "drizzle-orm";
import { logger } from "../services/loggerService";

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
  } catch (err: unknown) {
    const pgErr = err as { message?: string; detail?: string; code?: string; cause?: { message?: string; detail?: string } };
    logger.error("Error al eliminar detalles de promoción:", {
      promocionId,
      message: pgErr.message,
      detail: pgErr.detail,
      code: pgErr.code,
      cause: pgErr.cause?.message,
      causeDetail: pgErr.cause?.detail,
    });
    throw err;
  }
};
