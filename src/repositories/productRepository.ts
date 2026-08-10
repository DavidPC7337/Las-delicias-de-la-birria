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
  const [result] = await db.insert(productos).values({
    ...data,
    vigenciaHasta: data.vigenciaHasta ? new Date(data.vigenciaHasta) : null,
  }).$returningId();
  const [product] = await db.select().from(productos).where(eq(productos.idProducto, result.idProducto));
  return product;
};

export const updateProductById = async (id: number, data: Record<string, unknown>) => {
  await db
    .update(productos)
    .set(data)
    .where(eq(productos.idProducto, id));
  const [updated] = await db.select().from(productos).where(eq(productos.idProducto, id));
  return updated;
};

export const deleteProductById = async (id: number) => {
  await db
    .delete(productos)
    .where(eq(productos.idProducto, id));
};
