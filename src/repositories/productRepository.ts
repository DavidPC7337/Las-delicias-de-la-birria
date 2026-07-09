import { db } from "../db";
import { productos, categorias } from "../db/schemas";
import { eq } from "drizzle-orm";

export const findAllProducts = async () => {
  return db
    .select()
    .from(productos)
    .leftJoin(categorias, eq(productos.idCategoria, categorias.idCategoria));
};

export const findProductById = async (id: number) => {
  const [result] = await db
    .select()
    .from(productos)
    .leftJoin(categorias, eq(productos.idCategoria, categorias.idCategoria))
    .where(eq(productos.idProducto, id));

  return result;
};

export const findProductCategoryName = async (id: number) => {
  const [result] = await db
    .select({ nombre: categorias.nombre })
    .from(productos)
    .leftJoin(categorias, eq(productos.idCategoria, categorias.idCategoria))
    .where(eq(productos.idProducto, id));
  return result?.nombre ?? null;
};

export const findProductCategoryType = async (id: number) => {
  const [result] = await db
    .select({ tipoCategoria: categorias.tipoCategoria })
    .from(productos)
    .leftJoin(categorias, eq(productos.idCategoria, categorias.idCategoria))
    .where(eq(productos.idProducto, id));
  return result?.tipoCategoria ?? null;
};

export const insertProduct = async (data: {
  idCategoria: number;
  nombre: string;
  descripcion?: string | null;
  gramaje?: string | null;
  precio: string;
  vigenciaHasta?: string | null;
  createUserId: number;
  updateUserId: number;
}) => {
  const [product] = await db.insert(productos).values(data).returning();

  return product;
};

export const updateProductById = async (id: number, data: Record<string, unknown>) => {
  const [updated] = await db
    .update(productos)
    .set(data)
    .where(eq(productos.idProducto, id))
    .returning();

  return updated;
};

export const deleteProductById = async (id: number) => {
  const [deleted] = await db
    .delete(productos)
    .where(eq(productos.idProducto, id))
    .returning();

  return deleted;
};
