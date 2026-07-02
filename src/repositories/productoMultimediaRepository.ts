import { db } from "../db";
import { productoMultimedia } from "../db/schemas";
import { eq } from "drizzle-orm";

export const findMultimediaByProductId = async (productId: number) => {
  return await db
    .select()
    .from(productoMultimedia)
    .where(eq(productoMultimedia.idProducto, productId));
};

export const findPrincipalMultimediaByProductId = async (productId: number) => {
  const [result] = await db
    .select()
    .from(productoMultimedia)
    .where(eq(productoMultimedia.idProducto, productId))
    .limit(1);
  return result ?? null;
};

export const insertProductoMultimedia = async (data: {
  idProducto: number;
  nombre: string;
  descripcion?: string | null;
  tipoArchivo: string;
  urlRecurso: string;
  altText?: string | null;
  esPrincipal?: boolean;
  createUserId: number;
  updateUserId: number;
}) => {
  const [result] = await db.insert(productoMultimedia).values(data).returning();
  return result;
};

export const deleteMultimediaByProductId = async (productId: number) => {
  await db
    .delete(productoMultimedia)
    .where(eq(productoMultimedia.idProducto, productId));
};

export const deleteMultimediaById = async (id: number) => {
  await db
    .delete(productoMultimedia)
    .where(eq(productoMultimedia.idProductoMultimedia, id));
};

export const setPrincipalMultimedia = async (id: number) => {
  const [result] = await db
    .update(productoMultimedia)
    .set({ esPrincipal: true })
    .where(eq(productoMultimedia.idProductoMultimedia, id))
    .returning();
  return result;
};
