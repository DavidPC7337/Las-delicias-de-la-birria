import { db } from "../db";
import { categorias } from "../db/schemas";
import { eq } from "drizzle-orm";
import {
  findAllProducts,
  findProductById,
  insertProduct,
  updateProductById,
  deleteProductById,
} from "../repositories/productRepository";
import {
  findMultimediaByProductId,
  insertProductoMultimedia,
  deleteMultimediaByProductId,
} from "../repositories/productoMultimediaRepository";
import type { ServiceResponse } from "../types/serviceResponsesTypes";
import type { ProductDTO } from "../dtos/product.dto";
import { toProductDTO } from "../mappers/product.mapper";
import { findProductosDisponiblesBySucursal, findSucursalesByProducto, setProductoSucursal } from "../repositories/productoSucursalRepository";

const enrichWithMultimedia = async <T extends { idProducto: number }>(product: T, categoria: { nombre: string } | null | undefined) => {
  const multimedia = await findMultimediaByProductId(product.idProducto);
  return {
    ...product,
    categoria,
    multimedia,
  };
};

export const getProducts = async (idSucursal?: number) => {
  const results = await findAllProducts();

  let allowedIds: Set<number> | null = null;
  if (idSucursal) {
    const ids = await findProductosDisponiblesBySucursal(idSucursal);
    allowedIds = new Set(ids);
  }

  const products = await Promise.all(
    results.map(async (r) => {
      if (allowedIds && !allowedIds.has(Number(r.productos.idProducto))) return null;
      const enriched = await enrichWithMultimedia(r.productos, r.categorias);
      return toProductDTO(enriched as Parameters<typeof toProductDTO>[0]);
    }),
  );

  return products.filter(Boolean) as ProductDTO[];
};

export const setProductDisponibilidad = async (
  idProducto: number,
  idSucursales: number[],
  userId: number,
) => {
  await setProductoSucursal(idProducto, idSucursales, userId);
};

export const getProductDisponibilidad = async (idProducto: number) => {
  return findSucursalesByProducto(idProducto);
};

export const getProductById = async (id: number) => {
  const result = await findProductById(id);
  if (!result) return null;

  const enriched = await enrichWithMultimedia(result.productos, result.categorias);
  return toProductDTO(enriched as Parameters<typeof toProductDTO>[0]);
};

export const createProduct = async (
  data: {
    idCategoria: number;
    nombre: string;
    descripcion: string;
    gramaje: string;
    precio: string | number;
    vigenciaHasta: string | null;
    multimedia?: {
      urlRecurso: string;
      nombre: string;
      tipoArchivo: string;
      altText?: string | null;
      esPrincipal?: boolean;
    }[];
  },
  userId: number,
) => {
  const multimediaInput = data.multimedia ?? [];

  const product = await insertProduct({
    idCategoria: data.idCategoria,
    nombre: data.nombre,
    descripcion: data.descripcion,
    gramaje: data.gramaje,
    precio: typeof data.precio === "number" ? String(data.precio) : data.precio,
    vigenciaHasta: data.vigenciaHasta,
    createUserId: userId,
    updateUserId: userId,
  });

  if (multimediaInput.length > 0) {
    for (const mm of multimediaInput) {
      await insertProductoMultimedia({
        idProducto: product.idProducto,
        nombre: mm.nombre,
        tipoArchivo: mm.tipoArchivo,
        urlRecurso: mm.urlRecurso,
        altText: mm.altText ?? null,
        esPrincipal: mm.esPrincipal ?? multimediaInput.length === 1,
        createUserId: userId,
        updateUserId: userId,
      });
    }
  }

  const [catRow] = await db.select().from(categorias).where(eq(categorias.idCategoria, data.idCategoria));
  const enriched = await enrichWithMultimedia(product, catRow ?? null);
  return toProductDTO(enriched as Parameters<typeof toProductDTO>[0]);
};

export const updateProduct = async (
  id: number,
  data: Record<string, unknown>,
): Promise<ServiceResponse<ProductDTO>> => {
  const existing = await findProductById(id);
  if (!existing) {
    return { success: false, error: "PRODUCT_NOT_FOUND" };
  }

  const { multimedia: multimediaInput, ...productData } = data;

  const updated = await updateProductById(id, productData);
  if (!updated) {
    return { success: false, error: "PRODUCT_NOT_FOUND" };
  }

  if (multimediaInput !== undefined) {
    await deleteMultimediaByProductId(id);
    if (Array.isArray(multimediaInput) && multimediaInput.length > 0) {
      for (const mm of multimediaInput) {
        await insertProductoMultimedia({
          idProducto: id,
          nombre: mm.nombre,
          tipoArchivo: mm.tipoArchivo,
          urlRecurso: mm.urlRecurso,
          altText: mm.altText ?? null,
          esPrincipal: mm.esPrincipal ?? multimediaInput.length === 1,
          createUserId: Number(data.updateUserId) || existing.productos.updateUserId || existing.productos.createUserId,
          updateUserId: Number(data.updateUserId) || existing.productos.updateUserId || existing.productos.createUserId,
        });
      }
    }
  }

  const multimedia = await findMultimediaByProductId(id);
  const fullResult = await findProductById(id);
  if (!fullResult) {
    return { success: false, error: "PRODUCT_NOT_FOUND" };
  }
  const product = {
    ...fullResult.productos,
    categoria: fullResult.categorias,
    multimedia,
  };

  return { success: true, data: toProductDTO(product as Parameters<typeof toProductDTO>[0]) };
};

export const deleteProduct = async (
  id: number,
): Promise<ServiceResponse<null>> => {
  const existing = await findProductById(id);
  if (!existing) {
    return { success: false, error: "PRODUCT_NOT_FOUND" };
  }

  await deleteProductById(id);
  return { success: true, data: null };
};
