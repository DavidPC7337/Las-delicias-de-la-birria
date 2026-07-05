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
  const [combo] = await db.insert(combos).values(data).returning();
  return combo;
};

export const updateComboById = async (id: number, data: Record<string, unknown>) => {
  const [updated] = await db
    .update(combos)
    .set(data)
    .where(eq(combos.idCombo, id))
    .returning();
  return updated;
};

export const deleteComboById = async (id: number) => {
  const [deleted] = await db
    .delete(combos)
    .where(eq(combos.idCombo, id))
    .returning();
  return deleted;
};
