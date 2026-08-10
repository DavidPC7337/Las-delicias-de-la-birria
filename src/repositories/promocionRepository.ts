import { db } from "../db";
import { promociones } from "../db/schemas";
import { eq, and, lte, gte, or, isNull } from "drizzle-orm";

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
        or(isNull(promociones.vigenciaInicio), lte(promociones.vigenciaInicio, now)),
        or(isNull(promociones.vigenciaFin), gte(promociones.vigenciaFin, now)),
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
  vigenciaInicio: string | Date | null;
  vigenciaFin: string | Date | null;
  createUserId: number;
  updateUserId: number;
}) => {
  const dbData = {
    ...data,
    vigenciaInicio: data.vigenciaInicio ? (typeof data.vigenciaInicio === "string" ? new Date(data.vigenciaInicio) : data.vigenciaInicio) : null,
    vigenciaFin: data.vigenciaFin ? (typeof data.vigenciaFin === "string" ? new Date(data.vigenciaFin) : data.vigenciaFin) : null,
  };
  const [result] = await db.insert(promociones).values(dbData).$returningId();
  const [promo] = await db.select().from(promociones).where(eq(promociones.idPromocion, result.idPromocion));
  return promo;
};

export const updatePromocionById = async (id: number, data: Record<string, unknown>) => {
  await db
    .update(promociones)
    .set(data)
    .where(eq(promociones.idPromocion, id));
  const [updated] = await db.select().from(promociones).where(eq(promociones.idPromocion, id));
  return updated;
};

export const deletePromocionById = async (id: number) => {
  await db
    .delete(promociones)
    .where(eq(promociones.idPromocion, id));
};
