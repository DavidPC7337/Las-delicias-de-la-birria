import type { ProductDTO } from "../dtos/product.dto";
import type { ProductoMultimediaDTO } from "../dtos/productoMultimedia.dto";

const toMultimediaDTO = (mm: any): ProductoMultimediaDTO => ({
  idProductoMultimedia: Number(mm.idProductoMultimedia),
  idProducto: Number(mm.idProducto),
  nombre: mm.nombre,
  descripcion: mm.descripcion ?? null,
  tipoArchivo: mm.tipoArchivo,
  urlRecurso: mm.urlRecurso,
  altText: mm.altText ?? null,
  esPrincipal: mm.esPrincipal ?? false,
});

export const toProductDTO = (product: any): ProductDTO => {
  const multimediaList: any[] = product.multimedia ?? [];
  const principal = multimediaList.find((m: any) => m.esPrincipal) ?? multimediaList[0];

  return {
    id: product.idProducto,
    idCategoria: product.idCategoria,
    nombreCategoria: product.categoria?.nombre ?? "",
    nombre: product.nombre,
    descripcion: product.descripcion ?? null,
    gramaje: product.gramaje ?? null,
    precio: product.precio,
    vigenciaHasta: product.vigenciaHasta ?? null,
    imagen: principal?.urlRecurso ?? null,
    multimedia: multimediaList.map(toMultimediaDTO),
  };
};
