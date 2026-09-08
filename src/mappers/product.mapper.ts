import type { ProductDTO } from "../dtos/product.dto";
import type { ProductoMultimediaDTO } from "../dtos/productoMultimedia.dto";

type ProductoMultimediaRow = {
  idProductoMultimedia: number;
  idProducto: number;
  nombre: string;
  descripcion: string | null;
  tipoArchivo: string;
  urlRecurso: string;
  altText: string | null;
  esPrincipal: boolean | null;
  createDate: Date;
  createUserId: number;
  updateDate: Date;
  updateUserId: number;
  rowId: bigint | null;
};

type ProductRow = {
  idProducto: number;
  idCategoria: number;
  nombre: string;
  descripcion: string | null;
  gramaje: string | null;
  precio: string;
  vigenciaHasta: string | Date | null;
  createDate: Date;
  createUserId: number;
  updateDate: Date;
  updateUserId: number;
  rowId: bigint | null;
  categoria?: { nombre: string } | null;
  multimedia?: ProductoMultimediaRow[];
};

const toMultimediaDTO = (mm: ProductoMultimediaRow): ProductoMultimediaDTO => ({
  idProductoMultimedia: Number(mm.idProductoMultimedia),
  idProducto: Number(mm.idProducto),
  nombre: mm.nombre,
  descripcion: mm.descripcion ?? null,
  tipoArchivo: mm.tipoArchivo,
  urlRecurso: mm.urlRecurso,
  altText: mm.altText ?? null,
  esPrincipal: mm.esPrincipal ?? false,
});

const toDateStr = (v: string | Date | null | undefined): string | null => {
  if (v == null) return null;
  if (v instanceof Date) return v.toISOString().split("T")[0];
  return v;
};

export const toProductDTO = (product: ProductRow): ProductDTO => {
  const multimediaList = product.multimedia ?? [];
  const principal = multimediaList.find((m) => m.esPrincipal) ?? multimediaList[0];

  return {
    id: product.idProducto,
    idCategoria: product.idCategoria,
    nombreCategoria: product.categoria?.nombre ?? "",
    nombre: product.nombre,
    descripcion: product.descripcion ?? null,
    gramaje: product.gramaje ?? null,
    precio: product.precio,
    vigenciaHasta: toDateStr(product.vigenciaHasta),
    imagen: principal?.urlRecurso ?? null,
    multimedia: multimediaList.map(toMultimediaDTO),
  };
};
