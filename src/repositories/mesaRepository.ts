import { db } from "../db";
import { mesas } from "../db/schemas";
import { eq } from "drizzle-orm";

export const findAllMesas = async () => {
  return await db.select().from(mesas);
};

export const findMesaById = async (id: number) => {
  const [result] = await db
    .select()
    .from(mesas)
    .where(eq(mesas.idMesa, id));
  return result ?? null;
};

export const updateMesaEstado = async (id: number, estado: string) => {
  const [updated] = await db
    .update(mesas)
    .set({ estado })
    .where(eq(mesas.idMesa, id))
    .returning();
  return updated ?? null;
};
