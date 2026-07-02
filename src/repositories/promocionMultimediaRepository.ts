import { db } from "../db";
import { promocionesMultimedia } from "../db/schemas";
import { eq } from "drizzle-orm";

export const findMultimediaByPromocionId = async (promocionId: number) => {
  return await db
    .select()
    .from(promocionesMultimedia)
    .where(eq(promocionesMultimedia.idPromocion, promocionId));
};

export const insertPromocionMultimedia = async (data: {
  idPromocion: number;
  nombre: string;
  descripcion?: string | null;
  tipoArchivo: string;
  urlRecurso: string;
  altText?: string | null;
  esPrincipal?: boolean;
  createUserId: number;
  updateUserId: number;
}) => {
  const [result] = await db.insert(promocionesMultimedia).values(data).returning();
  return result;
};

export const deleteMultimediaByPromocionId = async (promocionId: number) => {
  await db
    .delete(promocionesMultimedia)
    .where(eq(promocionesMultimedia.idPromocion, promocionId));
};
