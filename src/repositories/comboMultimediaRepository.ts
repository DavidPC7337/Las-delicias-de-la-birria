import { db } from "../db";
import { comboMultimedia } from "../db/schemas";
import { eq } from "drizzle-orm";

export const findMultimediaByComboId = async (comboId: number) => {
  return await db
    .select()
    .from(comboMultimedia)
    .where(eq(comboMultimedia.idCombo, comboId));
};

export const insertComboMultimedia = async (data: {
  idCombo: number;
  nombre: string;
  descripcion?: string | null;
  tipoArchivo: string;
  urlRecurso: string;
  altText?: string | null;
  esPrincipal?: boolean;
  createUserId: number;
  updateUserId: number;
}) => {
  const [result] = await db.insert(comboMultimedia).values(data).returning();
  return result;
};

export const deleteMultimediaByComboId = async (comboId: number) => {
  await db
    .delete(comboMultimedia)
    .where(eq(comboMultimedia.idCombo, comboId));
};

export const deleteMultimediaById = async (id: number) => {
  await db
    .delete(comboMultimedia)
    .where(eq(comboMultimedia.idComboMultimedia, id));
};

export const setPrincipalMultimedia = async (id: number) => {
  const [result] = await db
    .update(comboMultimedia)
    .set({ esPrincipal: true })
    .where(eq(comboMultimedia.idComboMultimedia, id))
    .returning();
  return result;
};
