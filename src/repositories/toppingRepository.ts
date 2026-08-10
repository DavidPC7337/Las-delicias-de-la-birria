import { db } from "../db";
import { toppings } from "../db/schemas";
import { eq } from "drizzle-orm";

export const findToppingsByGrupoId = async (grupoId: number) => {
  return db
    .select()
    .from(toppings)
    .where(eq(toppings.idGrupo, grupoId));
};

export const findToppingById = async (id: number) => {
  const [result] = await db
    .select()
    .from(toppings)
    .where(eq(toppings.idTopping, id));
  return result ?? null;
};

export const insertTopping = async (data: {
  idGrupo: number;
  nombre: string;
  descripcion?: string | null;
  precioExtra?: string;
  vigenciaHasta?: string | null;
  createUserId: number;
  updateUserId: number;
}) => {
  const [result] = await db.insert(toppings).values({
    ...data,
    vigenciaHasta: data.vigenciaHasta ? new Date(data.vigenciaHasta) : null,
  }).$returningId();
  const [topping] = await db.select().from(toppings).where(eq(toppings.idTopping, result.idTopping));
  return topping;
};

export const updateTopping = async (
  id: number,
  data: Partial<{
    idGrupo: number;
    nombre: string;
    descripcion: string | null;
    precioExtra: string;
    vigenciaHasta: string | null;
    updateDate: Date;
    updateUserId: number;
  }>,
) => {
  await db
    .update(toppings)
    .set({
      ...data,
      vigenciaHasta: data.vigenciaHasta ? new Date(data.vigenciaHasta) : (data.vigenciaHasta === null ? null : undefined),
    })
    .where(eq(toppings.idTopping, id));
  const [result] = await db.select().from(toppings).where(eq(toppings.idTopping, id));
  return result ?? null;
};

export const deleteTopping = async (id: number) => {
  await db
    .delete(toppings)
    .where(eq(toppings.idTopping, id));
};
