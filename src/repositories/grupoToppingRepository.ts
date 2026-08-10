import { db } from "../db";
import { gruposToppings } from "../db/schemas";
import { eq } from "drizzle-orm";

export const findAllGrupos = async (tipoCategoria?: string) => {
  if (tipoCategoria) {
    return db.select().from(gruposToppings).where(eq(gruposToppings.tipoCategoria, tipoCategoria));
  }
  return db.select().from(gruposToppings);
};

export const findGrupoById = async (id: number) => {
  const [result] = await db
    .select()
    .from(gruposToppings)
    .where(eq(gruposToppings.idGrupo, id));
  return result ?? null;
};

export const insertGrupo = async (data: {
  nombre: string;
  descripcion?: string | null;
  tipoCategoria?: string;
  maxSeleccionados?: number;
  createUserId: number;
  updateUserId: number;
}) => {
  const [result] = await db.insert(gruposToppings).values(data).$returningId();
  const [grupo] = await db.select().from(gruposToppings).where(eq(gruposToppings.idGrupo, result.idGrupo));
  return grupo;
};

export const updateGrupo = async (
  id: number,
  data: Partial<{
    nombre: string;
    descripcion: string | null;
    tipoCategoria: string;
    maxSeleccionados: number;
    updateDate: Date;
    updateUserId: number;
  }>,
) => {
  await db
    .update(gruposToppings)
    .set(data)
    .where(eq(gruposToppings.idGrupo, id));
  const [result] = await db.select().from(gruposToppings).where(eq(gruposToppings.idGrupo, id));
  return result ?? null;
};

export const deleteGrupo = async (id: number) => {
  await db
    .delete(gruposToppings)
    .where(eq(gruposToppings.idGrupo, id));
};
