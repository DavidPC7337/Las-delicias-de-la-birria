import { db } from "../db";
import { combos } from "../db/schemas";
import { eq } from "drizzle-orm";

export const findAllCombos = async () => {
  return db.select().from(combos);
};

export const findComboById = async (id: number) => {
  const [result] = await db
    .select()
    .from(combos)
    .where(eq(combos.idCombo, id));
  return result ?? null;
};

export const insertCombo = async (data: {
  nombre: string;
  descripcion?: string | null;
  precio: string;
  vigenciaHasta?: string | null;
  createUserId: number;
  updateUserId: number;
}) => {
  const [result] = await db.insert(combos).values({
    ...data,
    vigenciaHasta: data.vigenciaHasta ? new Date(data.vigenciaHasta) : null,
  }).$returningId();
  const [combo] = await db.select().from(combos).where(eq(combos.idCombo, result.idCombo));
  return combo;
};

export const updateComboById = async (id: number, data: Record<string, unknown>) => {
  await db
    .update(combos)
    .set(data)
    .where(eq(combos.idCombo, id));
  const [updated] = await db.select().from(combos).where(eq(combos.idCombo, id));
  return updated;
};

export const deleteComboById = async (id: number) => {
  await db
    .delete(combos)
    .where(eq(combos.idCombo, id));
};
