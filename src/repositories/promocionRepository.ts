import { db } from "../db";
import { promociones } from "../db/schemas";
import { eq, and, lte, gte } from "drizzle-orm";

export const findAllPromociones = async () => {
  return db.select().from(promociones);
};

export const findActivePromociones = async () => {
  const now = new Date();
  return db
    .select()
    .from(promociones)
    .where(
      and(
        lte(promociones.vigenciaInicio, now),
        gte(promociones.vigenciaFin, now),
      ),
    );
};

export const findPromocionById = async (id: number) => {
  const [result] = await db
    .select()
    .from(promociones)
    .where(eq(promociones.idPromocion, id));
  return result ?? null;
};

export const insertPromocion = async (data: {
  nombre: string;
  descripcion?: string | null;
  tipoDescuento: string;
  valorDescuento: string;
  vigenciaInicio: string | Date;
  vigenciaFin: string | Date;
  createUserId: number;
  updateUserId: number;
}) => {
  const dbData = {
    ...data,
    vigenciaInicio: typeof data.vigenciaInicio === "string" ? new Date(data.vigenciaInicio) : data.vigenciaInicio,
    vigenciaFin: typeof data.vigenciaFin === "string" ? new Date(data.vigenciaFin) : data.vigenciaFin,
  };
  const [promo] = await db.insert(promociones).values(dbData).returning();
  return promo;
};

export const updatePromocionById = async (id: number, data: Record<string, unknown>) => {
  const [updated] = await db
    .update(promociones)
    .set(data)
    .where(eq(promociones.idPromocion, id))
    .returning();
  return updated;
};

export const deletePromocionById = async (id: number) => {
  const [deleted] = await db
    .delete(promociones)
    .where(eq(promociones.idPromocion, id))
    .returning();
  return deleted;
};
