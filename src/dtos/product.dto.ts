import type { ProductoMultimediaDTO } from "./productoMultimedia.dto";

export type ProductDTO = {
  id: number;
  idCategoria: number;
  nombreCategoria: string;
  nombre: string;
  descripcion: string | null;
  gramaje: string | null;
  precio: string;
  vigenciaHasta: string | null;
  imagen: string | null;
  multimedia: ProductoMultimediaDTO[];
};
