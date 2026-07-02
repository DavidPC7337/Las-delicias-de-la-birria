import { db } from "../db";
import { productoGruposToppings } from "../db/schemas";
import { and, eq } from "drizzle-orm";

export const findGruposByProductId = async (productId: number) => {
  return await db
    .select()
    .from(productoGruposToppings)
    .where(eq(productoGruposToppings.idProducto, productId));
};

export const findProductoGrupo = async (productId: number, grupoId: number) => {
  const [result] = await db
    .select()
    .from(productoGruposToppings)
    .where(
      and(
        eq(productoGruposToppings.idProducto, productId),
        eq(productoGruposToppings.idGrupo, grupoId),
      ),
    );
  return result ?? null;
};

export const insertProductoGrupo = async (data: {
  idProducto: number;
  idGrupo: number;
  createUserId: number;
  updateUserId: number;
}) => {
  const [result] = await db
    .insert(productoGruposToppings)
    .values(data)
    .returning();
  return result;
};

export const deleteProductoGrupo = async (productId: number, grupoId: number) => {
  await db
    .delete(productoGruposToppings)
    .where(
      and(
        eq(productoGruposToppings.idProducto, productId),
        eq(productoGruposToppings.idGrupo, grupoId),
      ),
    );
};

export const deleteAllGruposByProductId = async (productId: number) => {
  await db
    .delete(productoGruposToppings)
    .where(eq(productoGruposToppings.idProducto, productId));
};
